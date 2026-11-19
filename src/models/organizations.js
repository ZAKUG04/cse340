
import db from './db.js';

// Get all organizations
const getAllOrganizations = async () => {
    const query = `
        SELECT organization_id, name, description, contact_email, logo_filename
        FROM public.organization;
    `;

    const result = await db.query(query);
    return result.rows;
};

// Get organization details
const getOrganizationDetails = async (id) => {
    const query = `
        SELECT
            organization_id,
            name,
            description,
            contact_email,
            logo_filename
        FROM public.organization
        WHERE organization_id = $1;
    `;

    const result = await db.query(query, [id]);
    return result.rows[0];
};

// Create a new organization
const createOrganization = async (name, description, contact_email, logo_filename = null) => {
    const query = `
        INSERT INTO public.organization
            (name, description, contact_email, logo_filename)
        VALUES ($1, $2, $3, $4)
        RETURNING organization_id;
    `;

    const result = await db.query(query, [
        name,
        description,
        contact_email,
        logo_filename
    ]);

    return result.rows[0].organization_id;
};

// Update an existing organization
const updateOrganization = async (id, name, description, contact_email, logo_filename = null) => {
    const query = `
        UPDATE public.organization
        SET
            name = $1,
            description = $2,
            contact_email = $3,
            logo_filename = COALESCE($4, logo_filename)
        WHERE organization_id = $5
        RETURNING organization_id;
    `;

    const result = await db.query(query, [
        name,
        description,
        contact_email,
        logo_filename,
        id
    ]);

    if (result.rowCount === 0) {
        throw new Error('Organization not found');
    }

    return result.rows[0].organization_id;
};

export {
    getAllOrganizations,
    getOrganizationDetails,
    createOrganization,
    updateOrganization
};
