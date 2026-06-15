# Interactive UI Report Backend

This is a standard Spring Boot project layout for Spring Tools / STS.

## Project Layout

```text
report_backend/
|-- pom.xml
|-- src/
|   `-- main/
|       |-- java/
|       |   `-- com/evaluation/springboot/
|       |       |-- SpringbootApplication.java
|       |       |-- config/
|       |       |-- controller/
|       |       |-- dto/
|       |       |-- entity/
|       |       |-- repository/
|       |       `-- util/
|       `-- resources/
|           `-- application.properties
```

## Run From Spring Tools

1. Import/open this folder as a Maven Spring Boot project:
   `D:\DBS&DBE\Projects\Interactive_UI_report\report_backend`
2. Make sure PostgreSQL is running.
3. In pgAdmin4, create the database named `ReportGenerator`.
4. Run this main class:
   `com.evaluation.springboot.SpringbootApplication`

The backend starts on:

```text
http://localhost:8000
```

The frontend already points to this backend:

```env
VITE_API_GATEWAY_URL=http://localhost:8000
```

## Login

```text
username: admin
password: admin123
```

## PostgreSQL Settings

Configured in `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/ReportGenerator
spring.datasource.username=postgres
spring.datasource.password=admin123
```