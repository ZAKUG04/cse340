
import { validationResult } from 'express-validator';

import {
    getAllOrganizations,
    getOrganizationDetails,
    createOrganization,
    updateOrganization
} from '../models/organizations.js';

import {
    getProjectsByOrganizationId
} from '../models/projects.js';

// Display all organizations
const showOrganizationsPage = async (req, res) => {
    try {
        const organizations = await getAllOrganizations();

        res.render('organizations', {
            title: 'Our Partner Organizations',
            organizations
        });
    } catch (error) {
        console.error('Error getting organizations:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Display organization details
const showOrganizationDetailsPage = async (req, res) => {
    try {
        const organizationId = req.params.id;
        const organization = await getOrganizationDetails(organizationId);

        if (!organization) {
            return res.status(404).send('Organization not found.');
        }

        const projects = await getProjectsByOrganizationId(organizationId);

        res.render('organization', {
            title: organization.name,
            organization,
            projects
        });
    } catch (error) {
        console.error('Error getting organization details:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Display the form to create an organization
const showNewOrganizationForm = (req, res) => {
    res.render('new-organization', {
        title: 'Create New Organization',
        organization: {
            name: '',
            description: '',
            contact_email: ''
        },
        errors: []
    });
};

// Process the new organization form
const processNewOrganizationForm = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).render('new-organization', {
            title: 'Create New Organization',
            organization: req.body,
            errors: errors.array().map(error => error.msg)
        });
    }

    try {
        const organizationId = await createOrganization(
            req.body.name.trim(),
            req.body.description.trim(),
            req.body.contact_email.trim(),
            req.body.logo_filename
        );

        req.flash('success', 'Organization created successfully.');
        res.redirect(`/organization/${organizationId}`);
    } catch (error) {
        console.error('Error creating organization:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Display the form to edit an organization
const showEditOrganizationForm = async (req, res) => {
    try {
        const organizationId = req.params.id;
        const organization = await getOrganizationDetails(organizationId);

        if (!organization) {
            return res.status(404).send('Organization not found.');
        }

        res.render('edit-organization', {
            title: 'Edit Organization',
            organization,
            errors: []
        });
    } catch (error) {
        console.error('Error loading organization edit form:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Process the organization edit form
const processEditOrganizationForm = async (req, res) => {
    const organizationId = req.params.id;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).render('edit-organization', {
            title: 'Edit Organization',
            organization: {
                ...req.body,
                organization_id: organizationId
            },
            errors: errors.array().map(error => error.msg)
        });
    }

    try {
        const organization = await getOrganizationDetails(organizationId);

        if (!organization) {
            return res.status(404).send('Organization not found.');
        }

        await updateOrganization(
            organizationId,
            req.body.name.trim(),
            req.body.description.trim(),
            req.body.contact_email.trim(),
            null
        );

        req.flash('success', 'Organization updated successfully.');
        res.redirect(`/organization/${organizationId}`);
    } catch (error) {
        console.error('Error updating organization:', error);
        res.status(500).send('Something went wrong.');
    }
};

export {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm,
    showEditOrganizationForm,
    processEditOrganizationForm
};
