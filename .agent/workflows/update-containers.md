# Workflow: Pushing Updates to Containers

Since we've modified dependencies and the code, your `Dockerfile` (which is multi-stage) will handle the build inside a container. You **do not** need Maven installed locally.

## 1. Run the Build & Update
Open a terminal in the project root (`FrontEnd` directory) and run:
```powershell
docker-compose up -d --build user-service
```

This command will:
1. Download Maven inside a temporary container.
2. Compile your code and build the JAR.
3. Create a fresh Docker image.
4. Restart the `user-service` container.

## 2. Verify
Check the logs to ensure the AI service and Keycloak integration are healthy:
```powershell
docker-compose logs -f user-service
```

> [!NOTE]
> The frontend (`ng serve`) updates automatically as you save files, so no container action is needed for the frontend unless you are specifically running it via Docker too.
