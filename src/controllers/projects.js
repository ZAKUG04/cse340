
import { validationResult } from 'express-validator';

import {
    getAllProjects,
    getProjectDetails,
    createProject,
    updateProject
} from '../models/projects.js';

import { getAllOrganizations } from '../models/organizations.js';
import {
    getCategoriesByProjectId,
    getAllCategories,
    updateProjectCategories
} from '../models/categories.js';
import {
    addVolunteer,
    removeVolunteer,
    isUserVolunteering
} from '../models/volunteers.js';
// Display all service projects
const showProjectsPage = async (req, res) => {
    try {
        const projects = await getAllProjects();

        res.render('projects', {
            title: 'All Service Projects',
            projects
        });
    } catch (error) {
        console.error('Error getting projects:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Display details for a single service project
const showProjectDetailsPage = async (req, res) => {
    try {
        const projectId = req.params.id;
        const project = await getProjectDetails(projectId);

        if (!project) {
            return res.status(404).send('Project not found.');
        }

        const categories = await getCategoriesByProjectId(projectId);

        let isVolunteer = false;

        if (req.session.user) {
            isVolunteer = await isUserVolunteering(
                projectId,
                req.session.user.user_id
            );
        }

        res.render('project', {
            title: project.title,
            project,
            categories,
            isVolunteer
        });
    } catch (error) {
        console.error('Error getting project details:', error);
        res.status(500).send('Something went wrong.');
    }
};
// Display the form to create a project
const showNewProjectForm = async (req, res) => {
    try {
        const organizations = await getAllOrganizations();

        res.render('new-project', {
            title: 'Create New Project',
            organizations,
            project: {},
            errors: []
        });
    } catch (error) {
        console.error('Error loading new project form:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Process the new project form
const processNewProjectForm = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const organizations = await getAllOrganizations();

        return res.status(400).render('new-project', {
            title: 'Create New Project',
            organizations,
            project: req.body,
            errors: errors.array().map(error => error.msg)
        });
    }

    try {
        const projectId = await createProject(
            req.body.title.trim(),
            req.body.description.trim(),
            req.body.date,
            req.body.location.trim(),
            req.body.organizationId
        );

        req.flash('success', 'Project created successfully.');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error creating project:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Display the edit service project form
const showEditProjectForm = async (req, res) => {
    try {
        const projectId = req.params.id;
        const project = await getProjectDetails(projectId);

        if (!project) {
            return res.status(404).send('Project not found.');
        }

        const organizations = await getAllOrganizations();

        res.render('edit-project', {
            title: 'Edit Service Project',
            project,
            organizations,
            errors: []
        });
    } catch (error) {
        console.error('Error displaying edit form:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Process the edit service project form
const processEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const organizations = await getAllOrganizations();

        return res.status(400).render('edit-project', {
            title: 'Edit Service Project',
            project: {
                ...req.body,
                project_id: projectId
            },
            organizations,
            errors: errors.array().map(error => error.msg)
        });
    }

    try {
        await updateProject(
            req.body.title.trim(),
            req.body.description.trim(),
            req.body.date,
            req.body.location.trim(),
            req.body.organizationId,
            projectId
        );

        req.flash('success', 'Project updated successfully.');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error updating project:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Display the form to assign categories to a project
const showAssignCategoriesForm = async (req, res) => {
    try {
        const projectId = req.params.id;
        const project = await getProjectDetails(projectId);

        if (!project) {
            return res.status(404).send('Project not found.');
        }

        const categories = await getAllCategories();
        const assignedCategories = await getCategoriesByProjectId(projectId);

        const selectedCategoryIds = assignedCategories.map(
            category => category.category_id
        );

        res.render('assign-categories', {
            title: 'Manage Project Categories',
            project,
            categories,
            selectedCategoryIds
        });

    } catch (error) {
        console.error('Error loading category assignment form:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Process category assignments
const processAssignCategoriesForm = async (req, res) => {
    try {
        const projectId = req.params.id;
        const project = await getProjectDetails(projectId);

        if (!project) {
            return res.status(404).send('Project not found.');
        }

        let categoryIds = req.body.category_ids || [];

        if (!Array.isArray(categoryIds)) {
            categoryIds = [categoryIds];
        }

        const categories = await getAllCategories();
        const validIds = categories.map(category => String(category.category_id));

        const invalidIds = categoryIds.some(
            id => !validIds.includes(String(id))
        );

        if (invalidIds) {
            return res.status(400).send('Invalid category selection.');
        }

        await updateProjectCategories(
            projectId,
            categoryIds.map(Number)
        );

        req.flash('success', 'Project categories updated successfully.');
        res.redirect(`/project/${projectId}`);

    } catch (error) {
        console.error('Error updating project categories:', error);
        res.status(500).send('Something went wrong.');
    }
};
// Process volunteer registration
const processVolunteer = async (req, res) => {
    try {
        const projectId = req.params.id;
        const userId = req.session.user.user_id;

        await addVolunteer(projectId, userId);

        req.flash('success', 'You are now volunteering for this project.');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error registering volunteer:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Process volunteer removal
const processRemoveVolunteer = async (req, res) => {
    try {
        const projectId = req.params.id;
        const userId = req.session.user.user_id;

        await removeVolunteer(projectId, userId);

        req.flash('success', 'Your volunteer registration was removed.');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error removing volunteer:', error);
        res.status(500).send('Something went wrong.');
    }
};
export {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    showAssignCategoriesForm,
    processAssignCategoriesForm,
    processVolunteer,
    processRemoveVolunteer
};