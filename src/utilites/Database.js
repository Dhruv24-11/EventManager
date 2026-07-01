import SQLite from 'react-native-sqlite-storage';

const getDBConnection = async () => {
    return SQLite.openDatabase({ name: 'PunchDB.db', location: 'default' });
};

// Create Table
export const createTable = async () => {
    const db = await getDBConnection();
    db.transaction((tx) => {
        tx.executeSql(
            `CREATE TABLE IF NOT EXISTS Punches (
                id INTEGER PRIMARY KEY AUTOINCREMENT, 
                time TEXT,  
                latitude DOUBLE, 
                longitude DOUBLE, 
                imageId TEXT,
                screen_image TEXT,
                punch_type TEXT, 
                last_punch_time TEXT,  
                screen_name TEXT,
                synced INTEGER DEFAULT 0
            );`,
            [],
            () => console.log('Table created successfully'),
            (_, error) => console.error('Table creation error:', error.message || error)
        );
    });
};

export const storePunch = async (time, latitude, longitude, image, screenimage, punchType) => {
    const db = await getDBConnection();
    const imageString = JSON.stringify(image);
    const screenString = JSON.stringify(screenimage);
    const lastPunchTime = new Date().toISOString(); // Get the current time
    const screenName = 'HRMS'; // Set the screen name
    console.log('Storing Punch:', { time, latitude, longitude, image: imageString, screenimage: screenString, punchType, last_punch_time: lastPunchTime, screen_name: screenName });
    db.transaction((tx) => {
        tx.executeSql(
            'INSERT INTO Punches (time, latitude, longitude, imageId, screen_image, punch_type, synced, last_punch_time, screen_name) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?);',
            [time, latitude, longitude, imageString, screenString, punchType, lastPunchTime, screenName],
            (_, result) => {
                console.log('Punch stored successfully:', result);
                getAllPunches();
            },
            (_, error) => console.error('Punch store error:', error.message || error)
        );
    });
};
// Get All Stored Punches
export const getAllPunches = async () => {
    console.log("Fetching all stored punches...");

    const db = await getDBConnection();
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                "SELECT * FROM Punches WHERE synced = 0;",
                [],
                (_, results) => {
                    let punches = [];
                    for (let i = 0; i < results.rows.length; i++) {
                        punches.push(results.rows.item(i));
                    }
                    console.log("Stored Punches:", punches);
                    resolve(punches);
                },
                (_, error) => {
                    console.error("Error fetching punches:", error.message || error);
                    reject(error);
                }
            );
        });
    });
};


const fetchPunches = async () => {
    try {
        const punches = await getAllPunches();
        console.log("Fetched Punches:", punches);
    } catch (error) {
        console.error("Error fetching punches:", error);
    }
};

fetchPunches();



// Delete Punch Record
export const deletePunch = async (id) => {
    console.log("ID IN DEL PUNCH", id);

    const db = await getDBConnection();
    db.transaction((tx) => {
        tx.executeSql(
            'DELETE FROM Punches WHERE id = ?;',
            [id],
            () => console.log(`Punch with id ${id} deleted`),
            (_, error) => console.error('Error deleting punch:', error.message || error)
        );
    });
};

export const deleteAllVisits = async () => {
    const db = await getDBConnection();
    db.transaction((tx) => {
        tx.executeSql(
            'DELETE FROM Punches WHERE punch_type = "VISIT";',
            [],
            () => console.log("All offline visit records deleted."),
            (_, error) => console.error("Error deleting offline visits:", error.message || error)
        );
    });
};


export const createModulePermissionsTable = async () => {
    const db = await getDBConnection();
    db.transaction((tx) => {
        tx.executeSql(
            `CREATE TABLE IF NOT EXISTS ModulePermissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                company_id TEXT,
                is_hrms INTEGER DEFAULT 0,
                is_live_tracking INTEGER DEFAULT 0,
                is_chat INTEGER DEFAULT 0,
                is_leaves INTEGER DEFAULT 0,
                is_shift INTEGER DEFAULT 0,
                is_wfh INTEGER DEFAULT 0,
                last_updated TEXT
            );`,
            [],
            () => console.log('Module permissions table created successfully'),
            (_, error) => console.error('Module permissions table creation error:', error.message || error)
        );
    });
};

// Update the store permissions function
export const storeModulePermissions = async (permissions) => {
    const db = await getDBConnection();
    const lastUpdated = new Date().toISOString();

    db.transaction((tx) => {
        tx.executeSql(
            `INSERT OR REPLACE INTO ModulePermissions 
            (company_id, is_hrms, is_live_tracking, is_chat, is_leaves, is_shift, is_wfh, last_updated) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
            [
                permissions.company_id,
                permissions.is_hrms ? 1 : 0,
                permissions.is_live_tracking ? 1 : 0,
                permissions.is_chat ? 1 : 0,
                permissions.is_leaves ? 1 : 0,
                permissions.is_shift ? 1 : 0,
                permissions.is_wfh ? 1 : 0,
                lastUpdated
            ],
            () => console.log('Module permissions stored successfully'),
            (_, error) => console.error('Module permissions store error:', error.message || error)
        );
    });
};

// Update the get permissions function
export const getModulePermissions = async (companyId) => {
    const db = await getDBConnection();
    return new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql(
                "SELECT * FROM ModulePermissions WHERE company_id = ?;",
                [companyId],
                (_, results) => {
                    if (results.rows.length > 0) {
                        const permissions = results.rows.item(0);
                        resolve({
                            is_hrms: permissions.is_hrms === 1,
                            is_live_tracking: permissions.is_live_tracking === 1,
                            is_chat: permissions.is_chat === 1,
                            is_leaves: permissions.is_leaves === 1,
                            is_shift: permissions.is_shift === 1,
                            is_wfh: permissions.is_wfh === 1,
                            last_updated: permissions.last_updated
                        });
                    } else {
                        resolve(null);
                    }
                },
                (_, error) => {
                    console.error("Error fetching module permissions:", error.message || error);
                    reject(error);
                }
            );
        });
    });
};


