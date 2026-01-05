db = db.getSiblingDB('admin');
db.createUser({
    user: "kalyan",
    pwd: "kalyanPassword",
    roles: [
        { role: "readWrite", db: "user" },
        { role: "dbAdmin", db: "user" }
    ]
});

print("✅ Custom MongoDB user created successfully!");
