import {
    getAllProjects,
    getProjectDetails,
    updateProject
} from '../models/projects.js';
import { getAllOrganizations } from '../models/organizations.js';
import {
    getCategoriesByProjectId
} from '../models/categories.js';

// Display upcoming service projects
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
// Display details for a single service project
const showProjectDetailsPage = async (req, res) => {
    try {
        const projectId = req.params.id;

        const project = await getProjectDetails(projectId);

        if (!project) {
            return res.status(404).send('Project not found.');
        }

        const categories = await getCategoriesByProjectId(projectId);

        const title = project.title;

        res.render('project', {
            title,
            project,
            categories
        });

    } catch (error) {
        console.error('Error getting project details:', error);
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
            organizations
        });

    } catch (error) {
        console.error('Error displaying edit form:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Process the edit service project form
const processEditProjectForm = async (req, res) => {
    try {
        const projectId = req.params.id;
        const {
            title,
            description,
            date,
            location,
            organizationId
        } = req.body;

        await updateProject(
            title,
            description,
            date,
            location,
            organizationId,
            projectId
        );

        res.redirect(`/project/${projectId}`);

    } catch (error) {
        console.error('Error updating project:', error);
        res.status(500).send('Something went wrong.');
    }
};

export {
    showProjectsPage,
    showProjectDetailsPage,
    showEditProjectForm,
    processEditProjectForm
};