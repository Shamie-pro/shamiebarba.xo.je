## My system: Pupil Entry and Exit Log

**Developer:**  Shamie, Barba ( BSIT-3B)

### The problem in my own words
At Sta. Lumina Elementary School, parents have a hard time knowing if their children have arrived safely at school. Teachers also find it difficult to check which pupils are still inside the school after dismissal. My system will help by recording the time pupils enter and leave the school so parents and teachers can easily check their status.

### Roles
| Role | What they can do |
| --- | --- |
| Guard | Can record the time pupils enter and leave    the school and manage gate logs.|
| Teacher | Can view the pupils in their own section and check which pupils are still inside the school after dismissal. |
|Guardian | Can view the entry and exit records of their own children.|

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| Pupils | id, pupil_number, first_name, last_name, section, grade_level, created_at |
| Guardians | id, pupil_id, first_name, last_name, contact_number, email, created_at |
|Gate Logs| id, pupil_id, guard_id, log_type, log_time, created_at |

### Key feature
My system will show guardians the time their children entered and left the school each day. It will also show teachers a list of pupils in their section who are still inside the school 30 minutes after dismissal. PHP will check the users' roles and records to make sure they can only access the information they are allowed to see.

### Rules (who can do what)
- Guards can record the entry and exit of pupils.
- Guards can manage pupil gate logs.
- Teachers can only view pupils assigned to their own section.
- Teachers can see which pupils are still inside the school 30 minutes after dismissal.
- Guardians can only view the records of their own children.
- Guardians cannot view the records of other pupils.
- Only logged-in users can access the features allowed for their roles.
- The system will use the server's time when recording pupil entries and exits.
- The system must use prepared statements to protect the database.
- The system must have search and pagination when there are more than 20 records.
- Guards can add, edit and delete pupil and guardian records.
- A pupil must enter before leaving, and cannot enter twice in a row (entry and exit must alternate). Breaking this returns 409.
