import db from './db.js';

// Get all categories
const getAllCategories = async () => {
    const query = `
        SELECT category_id, name
        FROM category
        ORDER BY category_id;
    `;

    const result = await db.query(query);
    return result.rows;
};

// Get a single category by ID
const getCategoryById = async (id) => {
    const query = `
        SELECT category_id, name
        FROM category
        WHERE category_id = $1;
    `;

    const result = await db.query(query, [id]);
    return result.rows[0];
};

// Get all categories associated with a project
const getCategoriesByProjectId = async (id) => {
    const query = `
        SELECT
            c.category_id,
            c.name
        FROM category c
        JOIN project_category pc
            ON c.category_id = pc.category_id
        WHERE pc.project_id = $1
        ORDER BY c.name;
    `;

    const result = await db.query(query, [id]);
    return result.rows;
};

// Get all projects associated with a category
const getProjectsByCategoryId = async (id) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.date,
            p.location
        FROM project p
        JOIN project_category pc
            ON p.project_id = pc.project_id
        WHERE pc.category_id = $1
        ORDER BY p.date ASC;
    `;

    const result = await db.query(query, [id]);
    return result.rows;
};

 // Create a new category
const createCategory = async (name) => {
    const query = `
        INSERT INTO category (name)
        VALUES ($1)
        RETURNING category_id;
    `;

    const result = await db.query(query, [name]);

    return result.rows[0].category_id;
};

// Update an existing category
const updateCategory = async (category_id, name) => {
    const query = `
        UPDATE category
        SET name = $1
        WHERE category_id = $2
        RETURNING category_id;
    `;

    const result = await db.query(query, [name, category_id]);

    if (result.rowCount === 0) {
        throw new Error('Category not found');
    }

    return result.rows[0].category_id;
};

// Update categories assigned to a project

const updateProjectCategories = async (project_id, category_ids) => {
    const client = await db.connect();

    try {
        await client.query('BEGIN');

        // Remove previous category assignments
        await client.query(
            `DELETE FROM project_category WHERE project_id = $1`,
            [project_id]
        );

        // Insert the newly selected categories
        if (category_ids.length > 0) {
            await client.query(
                `INSERT INTO project_category (project_id, category_id)
                 SELECT $1, category_id
                 FROM unnest($2::integer[]) AS category_id`,
                [project_id, category_ids]
            );
        }

        await client.query('COMMIT');

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

export {
    getAllCategories,
    getCategoryById,
    getCategoriesByProjectId,
    getProjectsByCategoryId,
    createCategory,
    updateCategory,
    updateProjectCategories
};