
import { body } from 'express-validator';

const projectValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Project title is required.')
        .isLength({ min: 3, max: 100 })
        .withMessage('Project title must be between 3 and 100 characters.'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Project description is required.')
        .isLength({ min: 3, max: 1000 })
        .withMessage('Project description must be between 3 and 1000 characters.'),

    body('date')
        .notEmpty()
        .withMessage('Project date is required.')
        .isISO8601()
        .withMessage('Please enter a valid date.'),

    body('location')
        .trim()
        .notEmpty()
        .withMessage('Project location is required.')
        .isLength({ min: 3, max: 100 })
        .withMessage('Project location must be between 3 and 100 characters.'),

    body('organizationId')
        .notEmpty()
        .withMessage('Please select an organization.')
        .isInt({ min: 1 })
        .withMessage('Please select a valid organization ID.')
];

export { projectValidation };
