# TaskFlow REST API · Express
Use Node.js 24 LTS. Run npm ci and npm start. Visit /api/health. Trace a request from the route to its controller. The baseline supports CRUD with a temporary array.

Implement title edits in PATCH in addition to status edits. Validate both fields before modifying a task. Test a request that changes both fields and an invalid request that leaves the task unchanged.

## Test the API
Use Thunder Client or Postman with http://localhost:5000/api/tasks.

| Action | Request | Expect |
| --- | --- | --- |
| List | GET /api/tasks | 200 and task array |
| Create | POST /api/tasks with {"title":"Try TaskFlow"} | 201 and an id |
| Complete | PATCH /api/tasks/:id with {"status":"done"} | 200 and completed task |
| Delete | DELETE /api/tasks/:id | 204 with no body |
| Create blank title | POST /api/tasks with {"title":" "} | 400 |
| Read a deleted record via PATCH | Repeat PATCH with a valid status | 404 |

Set Content-Type to application/json for requests with bodies. Replace :id with the created task ID.

## Deploy on Render
Create a Web Service from your repository. Set build to npm ci and start to npm start. Render supplies PORT. Verify /api/health and CRUD against the new URL. Use sample data only. Tasks reset on restart in this lab.

## Automated grading

Run `npm test`. The grader starts Express on an unused local port and checks CRUD and validation. No database or deployment is required for the automated check.

Open a pull request targeting `main` and complete the submission checklist. The Autograde Submission check runs when you open or update the pull request.
