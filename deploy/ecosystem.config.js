module.exports = {
  apps: [
    {
      name: 'book-backend',
      cwd: '/opt/book-marketing/backend',
      script: 'dist/main.js',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '450M',
      autorestart: true,
      time: true,
    },
    {
      name: 'book-frontend',
      cwd: '/opt/book-marketing/frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000 -H 127.0.0.1',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '700M',
      autorestart: true,
      time: true,
    },
  ],
};
