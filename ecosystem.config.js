module.exports = {
    apps: [
        {
            name: 'wktrend',
            script: 'node_modules/next/dist/bin/next',
            args: 'start',
            cwd: '/opt/wktrend',
            instances: 1,
            autorestart: true,
            watch: false,
            max_memory_restart: '1G',
            env_production: {
                NODE_ENV: 'production',
                PORT: 3000,
            },
            error_file: '/var/log/wktrend/error.log',
            out_file: '/var/log/wktrend/out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
            merge_logs: true,
            time: true,
        },
    ],
};
