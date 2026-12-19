<?php
// LOCAL ONLY. Copy this file to config.local.php (same folder) and edit it.
// config.local.php is ignored by git, so your local password never reaches GitHub.
// On the server, a different config is provided automatically.
return [
    'db_host' => '127.0.0.1',
    'db_name' => 'shamie_bantayeskwela',   // YOUR OWN database in phpMyAdmin, then import database.sql
    'db_user' => 'root',
    'db_pass' => '',                       // XAMPP default is empty

    // OPTIONAL: school dismissal time (24h, HH:MM). Default is 16:00.
    // For a Postman demo at any hour, set '00:00' so "30 minutes after dismissal" has already passed.
    // 'dismissal_time' => '16:00',
];
