
import { body } from 'express-validator';

const organizationValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Organization name is required.')
        .isLength({ min: 3, max: 100 })
        .withMessage('Organization name must be between 3 and 100 characters.'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Organization description is required.')
        .isLength({ min: 3, max: 500 })
        .withMessage('Description must be between 3 and 500 characters.'),

    body('contact_email')
        .trim()
        .notEmpty()
        .withMessage('Contact email is required.')
        .isEmail()
        .withMessage('Please enter a valid email address.'),
    body('logo_filename')
    .trim()
    .notEmpty()
    .withMessage('Please select an organization logo.')
    .isIn([
        'organization-1.jpg',
        'organization-2.jpg',
        'organization-3.jpg'
    ])
    .withMessage('Please select a valid organization logo.')
        
];

export { organizationValidation };
