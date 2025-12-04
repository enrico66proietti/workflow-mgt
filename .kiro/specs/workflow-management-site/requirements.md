# Requirements Document

## Introduction

This document specifies the requirements for a technical workflow management site that provides user authentication and comprehensive CRUD operations for workflow items. The system consists of a landing page with authentication capabilities and a main dashboard that enables users to create, read, update, delete, list, and execute workflow items.

## Glossary

- **System**: The workflow management web application
- **User**: An individual who interacts with the System to manage workflow items
- **Workflow Item**: A discrete unit of work or process that can be managed through the System, containing a Name field (unique identifier), a Description field (maximum 80 characters), a Params field for detailed parameters, a State field with values "Active" or "Draft", required Email User ID and Email User Password fields, and a Prefix Bucket field (optional during creation, defaults to name + "_", cannot be updated)
- **State**: An attribute of a Workflow Item indicating its status, with three possible values: "Active", "Draft", or "Closed"
- **Authentication Session**: A validated period during which a User can access protected features
- **Status Permission**: A special permission (status:workflows) that allows a User to modify only the State field of a Workflow Item
- **CRUD Operations**: Create, Read, Update, and Delete operations on Workflow Items
- **Dashboard**: The main interface page accessible after successful authentication
- **Auth0**: An external authentication service provider that handles user identity verification

## Requirements

### Requirement 1: User Authentication

**User Story:** As a User, I want to log in and log out of the site using Auth0, so that I can securely access workflow management features

#### Acceptance Criteria

1. THE System SHALL provide a landing page with an Auth0 login button
2. WHEN a User initiates login, THE System SHALL redirect the User to Auth0 for authentication
3. WHEN Auth0 validates User credentials, THE System SHALL create an Authentication Session with the Auth0 token
4. WHEN a User requests logout, THE System SHALL terminate the Authentication Session and clear Auth0 tokens
5. WHEN a User attempts to access the Dashboard without an Authentication Session, THE System SHALL redirect the User to the landing page
6. WHILE an Authentication Session is active, THE System SHALL display the User's authentication status

### Requirement 2: Dashboard Navigation

**User Story:** As an authenticated User, I want to access a dashboard with workflow operation options, so that I can choose which action to perform

#### Acceptance Criteria

1. WHEN a User completes authentication, THE System SHALL display the Dashboard
2. THE System SHALL provide navigation options for Create, Read, Update, Delete, List, and Run operations
3. WHEN a User selects an operation, THE System SHALL navigate to the corresponding page
4. THE System SHALL maintain the Authentication Session across all navigation actions

### Requirement 3: Create Workflow Item

**User Story:** As an authenticated User, I want to create new workflow items with description, parameters, and state, so that I can add work processes to the system

#### Acceptance Criteria

1. THE System SHALL provide a Create page with a Name input field (unique, maximum 100 characters), a Description input field limited to 80 characters, a Params input field, required Email User ID and Email User Password fields, and an optional Prefix Bucket field
2. WHEN a User submits a new Workflow Item, THE System SHALL validate that the Name is unique and does not exceed 100 characters
3. WHEN a User submits a new Workflow Item, THE System SHALL validate that the Description does not exceed 80 characters
4. WHEN a User submits a new Workflow Item, THE System SHALL validate that Name, Description, Params, Email User ID, and Email User Password fields contain data
5. IF Prefix Bucket is not provided, THEN THE System SHALL set Prefix Bucket to the Name field value concatenated with an underscore
6. WHEN a Workflow Item is created, THE System SHALL automatically set the State to "Closed"
7. THE System SHALL prevent modification of the State field through the Create page
8. IF input validation succeeds, THEN THE System SHALL store the new Workflow Item with Name, Description, Params, State (set to "Closed"), Email User ID, Email User Password, and Prefix Bucket
9. WHEN a Workflow Item is successfully created, THE System SHALL display a confirmation message
10. IF input validation fails, THEN THE System SHALL display error messages indicating the validation issues

### Requirement 4: Read Workflow Item

**User Story:** As an authenticated User, I want to view details of individual workflow items, so that I can review their description, parameters, and state

#### Acceptance Criteria

1. THE System SHALL provide a Read page that displays Workflow Item details
2. WHEN a User requests to view a Workflow Item, THE System SHALL retrieve the Workflow Item data from storage
3. THE System SHALL display the Name, Description, Params, State, Email User ID, Email User Password (masked), and Prefix Bucket of the selected Workflow Item
4. IF a requested Workflow Item does not exist, THEN THE System SHALL display an error message

### Requirement 5: Update Workflow Item

**User Story:** As an authenticated User, I want to modify existing workflow items, so that I can keep workflow information current

#### Acceptance Criteria

1. THE System SHALL provide an Update page with pre-populated Name (read-only), Description, Params, Email User ID, Email User Password, and Prefix Bucket (read-only) showing current Workflow Item data
2. WHEN a User modifies the Description field, THE System SHALL validate that it does not exceed 80 characters
3. WHEN a User modifies Workflow Item fields, THE System SHALL validate that Description, Params, Email User ID, and Email User Password contain data
4. THE System SHALL prevent modification of the Name, State, and Prefix Bucket fields through the Update page
5. THE System SHALL allow modification of Description, Params, Email User ID, and Email User Password fields
6. IF validation succeeds, THEN THE System SHALL save the modified Workflow Item including updated Email User ID and Email User Password
7. WHEN a Workflow Item is successfully updated, THE System SHALL display a confirmation message
8. IF validation fails, THEN THE System SHALL display error messages indicating the validation issues

### Requirement 6: Delete Workflow Item

**User Story:** As an authenticated User, I want to remove workflow items, so that I can eliminate obsolete or incorrect entries

#### Acceptance Criteria

1. THE System SHALL provide a Delete page that displays the Workflow Item to be removed
2. WHEN a User requests deletion, THE System SHALL prompt for confirmation
3. WHEN a User confirms deletion, THE System SHALL remove the Workflow Item from storage
4. WHEN a Workflow Item is successfully deleted, THE System SHALL display a confirmation message
5. IF deletion fails, THEN THE System SHALL display an error message with the failure reason

### Requirement 7: List Workflow Items

**User Story:** As an authenticated User, I want to view all workflow items with their description and state, so that I can browse and select items for further operations

#### Acceptance Criteria

1. THE System SHALL provide a List page that displays all Workflow Items
2. THE System SHALL display the Description and State fields for each Workflow Item in the list
3. WHEN a User selects a Workflow Item from the list, THE System SHALL enable navigation to Read, Update, or Delete operations for that item
4. THE System SHALL provide a State button for each Workflow Item in the list
5. WHEN a User clicks the State button, THE System SHALL allow modification of only the State field
6. THE System SHALL provide State selection with three options: "Active", "Draft", or "Closed"
7. IF no Workflow Items exist, THEN THE System SHALL display a message indicating the list is empty

### Requirement 8: Run Workflow

**User Story:** As an authenticated User, I want to execute workflow items, so that I can trigger the associated work processes

#### Acceptance Criteria

1. THE System SHALL provide a Run page that allows selection of a Workflow Item to execute
2. WHEN a User initiates workflow execution, THE System SHALL execute the selected Workflow Item
3. WHILE a workflow is executing, THE System SHALL display the execution status
4. WHEN workflow execution completes, THE System SHALL display the execution result
5. IF workflow execution fails, THEN THE System SHALL display an error message with failure details

### Requirement 9: Status-Only Update with Special Permission

**User Story:** As a User with status permissions, I want to update only the State field of workflow items, so that I can manage workflow states without modifying other fields

#### Acceptance Criteria

1. THE System SHALL provide a dedicated API endpoint at /api/workflows/{id}/status for status-only updates
2. WHEN a User requests a status-only update, THE System SHALL verify the User has the "status:workflows" permission
3. WHEN a User with "status:workflows" permission updates the State, THE System SHALL modify only the State field
4. THE System SHALL validate that the new State value is one of "Active", "Draft", or "Closed"
5. THE System SHALL prevent modification of any other Workflow Item fields through the status-only update endpoint
6. IF the User lacks "status:workflows" permission, THEN THE System SHALL return an authorization error
7. WHEN the State button in the List page is clicked, THE System SHALL call the status-only update API endpoint
8. IF the status update succeeds, THEN THE System SHALL refresh the workflow list to display the updated State
9. IF the status update fails, THEN THE System SHALL display an error message
