# How to run the project

### Backend
1. Navigate to backend directory - run
```cd backend```

2. Install `uv` - run
```curl -LsSf https://astral.sh/uv/install.sh | sh```
or visit https://docs.astral.sh/uv/getting-started/installation/

3. Install dependencies - run
```uv sync```

4. Run the server - run
```uv run fastapi dev main.py```

5. to run test 
```uv run pytest```

### Frontend

1. Navigate to frontend directory - run
```cd frontend```

2. Install nvm - run
```curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash```
or visit https://github.com/nvm-sh/nvm

3. use the correct node version - run
```nvm use```

4. Install dependencies - run
```npm install```

5. Run the server - run
```npm run dev```

6. to run test 
```npm run test```