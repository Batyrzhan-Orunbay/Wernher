# Wernher

A student social network for KBTU. Users post into **branches** (communities)
like `main`, `incognito`, `lost_and_found`, `dorm_life`, `tournaments` — or
create their own. Posts are short and title-less, support hashtags, mentions,
images, and reposts. Comments are threaded, posts and comments can be voted,
and users can follow each other, bookmark posts, and DM 1:1.

![Home feed](docs/home.png)

## Stack

- Backend: Django 5 + DRF + SimpleJWT (SQLite in dev)
- Frontend: Angular
- Media: local storage in dev, Azure Blob Storage in prod (optional)

## Structure

```
wernher/
├── backend/
│   ├── requirements.txt
│   ├── .env.example
│   └── src/
│       ├── manage.py
│       ├── wernher/
│       ├── accounts/
│       ├── branches/
│       ├── posts/
│       ├── comments/
│       ├── interactions/
│       ├── dms/
│       └── core/
├── frontend/
│   └── src/
│       └── app/
├── context/
│   ├── api-spec.md
│   └── task.md
├── postman/
│   └── Wernher.postman_collection.json
└── docs/
    └── home.png
```

## Run backend

Python 3.10+.

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
cd src
python manage.py migrate
python manage.py seed_branches
python manage.py runserver
```

API at `http://127.0.0.1:8000/api/`. Full reference in `context/api-spec.md`,
collection in `postman/`.

## Run frontend

```bash
cd frontend
npm install
npm start
```

App at `http://localhost:4200/`.

## Team

- Kenzhegaliyev Nursultan — 24B031840
- Orynbay Batyrzhan — 24B031959
- Yerlepes Bek — 24B031751
