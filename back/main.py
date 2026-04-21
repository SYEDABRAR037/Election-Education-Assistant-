from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import sqlite3
import json
import os

app = FastAPI(title="CivicGuide API", version="1.0.0")

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the actual origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database Initialization
def init_db():
    conn = sqlite3.connect('election.db')
    cursor = conn.cursor()
    
    # Timeline Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS timeline (
            id INTEGER PRIMARY KEY,
            label TEXT,
            title TEXT,
            content TEXT
        )
    ''')
    
    # Journey Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS journey (
            id INTEGER PRIMARY KEY,
            step INTEGER,
            title TEXT,
            description TEXT,
            actions TEXT
        )
    ''')

    # Seed Data (only if tables are empty)
    cursor.execute("SELECT COUNT(*) FROM timeline")
    if cursor.fetchone()[0] == 0:
        timeline_data = [
            (1, "Registration", "Voter Registration", "The first step is confirming your eligibility and getting on the voter rolls."),
            (2, "Primaries", "Primary Elections", "Political parties select their candidates for the general election."),
            (3, "Research", "Preparation", "Review sample ballots and research candidate platforms on key issues."),
            (4, "Early Voting", "Flexible Voting", "Many regions offer early in-person voting or mail-in ballots."),
            (5, "Election Day", "General Election", "Polls are typically open from early morning until evening. Bring your ID!"),
            (6, "Results", "Certification", "Election officials tabulate votes and formally certify the outcome.")
        ]
        cursor.executemany("INSERT INTO timeline (id, label, title, content) VALUES (?, ?, ?, ?)", timeline_data)

    cursor.execute("SELECT COUNT(*) FROM journey")
    if cursor.fetchone()[0] == 0:
        journey_data = [
            (1, 1, "Register to Vote", "Ensuring you are registered is the most critical first step.", json.dumps(["Check eligibility", "Find portal", "Verify address"])),
            (2, 2, "Research the Issues", "Knowledge is power. Dive deep into candidate platforms.", json.dumps(["Voter guides", "Watch debates", "Read platforms"])),
            (3, 3, "Cast Your Ballot", "Make sure you know your polling location and ID requirements.", json.dumps(["Locate polls", "Check ID", "Sample ballot"])),
            (4, 4, "See the Impact", "Your vote matters. Stay engaged even after the election.", json.dumps(["Sign up for updates", "Volunteer", "Follow audits"]))
        ]
        cursor.executemany("INSERT INTO journey (id, step, title, description, actions) VALUES (?, ?, ?, ?, ?)", journey_data)

    conn.commit()
    conn.close()

init_db()

# Assistant Knowledge Base (Enhanced)
ASSISTANT_KNOWLEDGE = {
    "register": "Registration is the first step. Visit your local government portal or Secretary of State website to start.",
    "primary": "Primary elections narrow down party candidates. Deadlines and rules vary by region.",
    "count": "Votes are counted through secure, bipartisan processes involving both machine tabulation and manual audits.",
    "id": "ID requirements vary. Most jurisdictions require a government-issued photo ID or a utility bill.",
    "mail": "Mail-in voting is available in many areas. Request your ballot at least two weeks before election day.",
    "deadline": "Registration typically closes 15-30 days before an election. Check your local site!",
    
    # Policy Explorer (New)
    "environment": "Government policies on environment focus on sustainable energy, carbon reduction, and conservation laws. Candidates often differ on the speed of transition to renewables.",
    "education": "Education policy covers school funding, student loans, and vocational training. Debate often centers on public vs. private funding models.",
    "healthcare": "Healthcare policy involves insurance access, drug pricing, and mental health support. Approaches range from universal coverage to market-based systems.",
    "economy": "Economic policies deal with taxation, job creation, and inflation control. Key debates include corporate tax rates and minimum wage adjustments."
}

# Quiz Data
QUIZ_QUESTIONS = [
    {
        "id": 1,
        "question": "What is the first step in the election process?",
        "options": ["Casting a vote", "Voter Registration", "Watching debates"],
        "answer": 1
    },
    {
        "id": 2,
        "question": "When does registration usually close before an election?",
        "options": ["On election day", "365 days before", "15-30 days before"],
        "answer": 2
    },
    {
        "id": 3,
        "question": "Which of these is used to narrow down party candidates?",
        "options": ["General Election", "Primary Election", "Exit Polls"],
        "answer": 1
    }
]

@app.get("/api/timeline")
def get_timeline():
    conn = sqlite3.connect('election.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM timeline")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@app.get("/api/journey")
def get_journey():
    conn = sqlite3.connect('election.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM journey ORDER BY step ASC")
    rows = cursor.fetchall()
    conn.close()
    
    result = []
    for row in rows:
        d = dict(row)
        d['actions'] = json.loads(d['actions'])
        result.append(d)
    return result

@app.get("/api/assistant")
def get_assistant_response(q: str = Query(..., min_length=2)):
    q_lower = q.lower()
    for key, response in ASSISTANT_KNOWLEDGE.items():
        if key in q_lower:
            return {"query": q, "response": response}
    
    return {
        "query": q, 
        "response": "That's a vital question. As a government assistant, I recommend checking official election office documentation for the most accurate details."
    }

@app.get("/api/quiz")
def get_quiz():
    return QUIZ_QUESTIONS

# --- Static File Serving ---
# Mount the frontend directory
# Note: In the Docker container, 'front' will be at the same level as 'back'
front_path = os.path.join(os.path.dirname(__file__), "..", "front")

# Serve the static files (CSS, JS, Images)
app.mount("/static", StaticFiles(directory=front_path), name="static")

# Serve the main index.html for all non-API routes (SPA style)
@app.get("/{full_path:path}")
async def serve_frontend(full_path: str):
    # Ignore API routes
    if full_path.startswith("api/"):
        return {"error": "Not Found"}
    
    # Check if requested file exists
    file_path = os.path.join(front_path, full_path)
    if os.path.isfile(file_path):
        return FileResponse(file_path)
    
    # Default to index.html for root or missing files
    return FileResponse(os.path.join(front_path, "index.html"))

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "CivicGuide API"}
