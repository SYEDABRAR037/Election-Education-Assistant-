# Use an official Python runtime as a parent image
FROM python:3.9-slim

# Set the working directory in the container
WORKDIR /app

# Copy the requirements file into the container
# Created on the fly here to avoid extra files
RUN echo "fastapi==0.104.1\nuvicorn==0.23.2\npython-multipart==0.0.6" > requirements.txt

# Install any needed packages specified in requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy the frontend and backend code into the container
COPY ./front /app/front
COPY ./back /app/back

# Create an empty database file so it exists
RUN touch /app/back/election.db

# Make port 8080 available to the world outside this container
EXPOSE 8080

# Run uvicorn when the container launches
# We run from the back directory so that ".." in main.py points to front correctly
CMD ["uvicorn", "back.main:app", "--host", "0.0.0.0", "--port", "8080"]
