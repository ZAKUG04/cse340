
import db from './db.js';

// Add a user as a volunteer for a project
const addVolunteer = async (projectId, userId) => {
    const query = `
        INSERT INTO project_volunteer
            (project_id, user_id)
        VALUES ($1, $2)
        ON CONFLICT (project_id, user_id)
        DO NOTHING
        RETURNING project_id;
    `;

    const result = await db.query(query, [
        projectId,
        userId
    ]);

    return result.rowCount > 0;
};

// Remove a user from a project
const removeVolunteer = async (projectId, userId) => {
    const query = `
        DELETE FROM project_volunteer
        WHERE project_id = $1
          AND user_id = $2
        RETURNING project_id;
    `;

    const result = await db.query(query, [
        projectId,
        userId
    ]);

    return result.rowCount > 0;
};

// Get all projects volunteered for by a user
const getVolunteeredProjectsByUserId = async (userId) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.description,
            p.date,
            p.location,
            o.name AS organization_name,
            pv.volunteer_date
        FROM project_volunteer pv
        JOIN project p
            ON pv.project_id = p.project_id
        JOIN organization o
            ON p.organization_id = o.organization_id
        WHERE pv.user_id = $1
        ORDER BY p.date ASC;
    `;

    const result = await db.query(query, [userId]);

    return result.rows;
};
// Check whether a user is volunteering for a project
const isUserVolunteering = async (projectId, userId) => {
    const query = `
        SELECT 1
        FROM project_volunteer
        WHERE project_id = $1
          AND user_id = $2;
    `;

    const result = await db.query(query, [
        projectId,
        userId
    ]);

    return result.rowCount > 0;
};

export {
    addVolunteer,
    removeVolunteer,
    getVolunteeredProjectsByUserId,
    isUserVolunteering
};