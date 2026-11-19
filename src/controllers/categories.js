
import { validationResult } from 'express-validator';

import {
    getAllCategories,
    getCategoryById,
    getProjectsByCategoryId,
    createCategory,
    updateCategory
} from '../models/categories.js';

// Display all categories
const showCategoriesPage = async (req, res) => {
    try {
        const categories = await getAllCategories();
        res.render('categories', {
            title: 'Project Categories',
            categories
        });
    } catch (error) {
        console.error('Error getting categories:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Display details for a single category
const showCategoryDetailsPage = async (req, res) => {
    try {
        const categoryId = req.params.id;
        const category = await getCategoryById(categoryId);

        if (!category) {
            return res.status(404).send('Category not found.');
        }

        const projects = await getProjectsByCategoryId(categoryId);

        res.render('category', {
            title: category.name,
            category,
            projects
        });
    } catch (error) {
        console.error('Error getting category details:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Display the form to create a category
const showNewCategoryForm = (req, res) => {
    res.render('new-category', {
        title: 'Create New Category',
        errors: [],
        name: ''
    });
};

// Process the new category form
const processNewCategoryForm = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).render('new-category', {
            title: 'Create New Category',
            errors: errors.array().map(error => error.msg),
            name: req.body.name
        });
    }

    try {
        const categoryId = await createCategory(req.body.name.trim());

        req.flash('success', 'Category created successfully.');
        res.redirect(`/category/${categoryId}`);
    } catch (error) {
        console.error('Error creating category:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Display the form to edit a category
const showEditCategoryForm = async (req, res) => {
    try {
        const categoryId = req.params.id;
        const category = await getCategoryById(categoryId);

        if (!category) {
            return res.status(404).send('Category not found.');
        }

        res.render('edit-category', {
            title: 'Edit Category',
            category,
            errors: []
        });
    } catch (error) {
        console.error('Error loading category edit form:', error);
        res.status(500).send('Something went wrong.');
    }
};

// Process the category edit form
const processEditCategoryForm = async (req, res) => {
    const categoryId = req.params.id;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).render('edit-category', {
            title: 'Edit Category',
            category: {
                category_id: categoryId,
                name: req.body.name
            },
            errors: errors.array().map(error => error.msg)
        });
    }

    try {
        const category = await getCategoryById(categoryId);

        if (!category) {
            return res.status(404).send('Category not found.');
        }

        await updateCategory(categoryId, req.body.name.trim());

        req.flash('success', 'Category updated successfully.');
        res.redirect(`/category/${categoryId}`);
    } catch (error) {
        console.error('Error updating category:', error);
        res.status(500).send('Something went wrong.');
    }
};

export {
    showCategoriesPage,
    showCategoryDetailsPage,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm
};
