import db from './db.js';

const getAllProjects = async () => {
    const query = `
        SELECT
            p.project_id,
            p.organization_id,
            p.title,
            p.description,
            p.location,
            p.date,
            o.name AS organization_name
        FROM project p
        JOIN organization o
            ON p.organization_id = o.organization_id
        ORDER BY p.project_id;
    `;

    const result = await db.query(query);
    return result.rows;
};

// Get the next upcoming service projects
const getUpcomingProjects = async (number_of_projects) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.description,
            p.date,
            p.location,
            p.organization_id,
            o.name AS organization_name
        FROM project p
        JOIN organization o
            ON p.organization_id = o.organization_id
        WHERE p.date >= CURRENT_DATE
        ORDER BY p.date ASC
        LIMIT $1;
    `;

    const result = await db.query(query, [number_of_projects]);
    return result.rows;
};

// Get a single service project by ID
const getProjectDetails = async (id) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.description,
            p.date,
            p.location,
            p.organization_id,
            o.name AS organization_name
        FROM project p
        JOIN organization o
            ON p.organization_id = o.organization_id
        WHERE p.project_id = $1;
    `;

    const result = await db.query(query, [id]);
    return result.rows[0];
};
const getProjectsByOrganizationId = async (id) => {
    const query = `
        SELECT
            project_id,
            title,
            date,
            location
        FROM project
        WHERE organization_id = $1
        ORDER BY date ASC;
    `;

    const result = await db.query(query, [id]);
    return result.rows;
};

// Update an existing service project
const updateProject = async (
    title,
    description,
    date,
    location,
    organization_id,
    project_id
) => {
    const query = `
        UPDATE project
        SET
            title = $1,
            description = $2,
            date = $3,
            location = $4,
            organization_id = $5
        WHERE project_id = $6
        RETURNING project_id;
    `;

    const values = [
        title,
        description,
        date,
        location,
        organization_id,
        project_id
    ];

    const result = await db.query(query, values);

    if (result.rowCount === 0) {
        throw new Error('Project not found');
    }

    return result.rows[0].project_id;
};

// Create a new service project
const createProject = async (
    title,
    description,
    date,
    location,
    organization_id
) => {
    const query = `
        INSERT INTO project
            (title, description, date, location, organization_id)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING project_id;
    `;

    const values = [
        title,
        description,
        date,
        location,
        organization_id
    ];

    const result = await db.query(query, values);

    return result.rows[0].project_id;
};


export {
    getAllProjects,
    getUpcomingProjects,
    getProjectDetails,
    getProjectsByOrganizationId,
    updateProject,
    createProject
};