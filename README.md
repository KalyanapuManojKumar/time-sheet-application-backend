
```
time-sheet-application-backend
├─ package-lock.json
├─ package.json
├─ README.md
├─ src
│  ├─ app.ts
│  ├─ config
│  │  ├─ auth-cookie.config.ts
│  │  └─ env.ts
│  ├─ database
│  │  └─ mongodb.ts
│  ├─ middlewares
│  │  ├─ error-handler.middleware.ts
│  │  ├─ not-found.middleware.ts
│  │  └─ request-validation.middleware.ts
│  ├─ modules
│  │  ├─ employee
│  │  ├─ notification
│  │  │  ├─ services
│  │  │  │  ├─ email.service.ts
│  │  │  │  └─ otp-notification.service.ts
│  │  │  └─ templates
│  │  │     └─ otp-email.template.ts
│  │  ├─ organization-admin
│  │  ├─ reporting-manager
│  │  └─ super-admin
│  │     ├─ controllers
│  │     │  └─ super-admin-auth.controller.ts
│  │     ├─ models
│  │     │  └─ super-admin.model.ts
│  │     ├─ routes
│  │     │  └─ super-admin-auth.routes.ts
│  │     ├─ services
│  │     │  ├─ super-admin-auth.service.ts
│  │     │  └─ super-admin-otp.service.ts
│  │     ├─ types
│  │     └─ validators
│  │        ├─ super-admin-auth.validator.ts
│  │        └─ super-admin-otp.validator.ts
│  ├─ queue
│  │  ├─ email.consumer.ts
│  │  ├─ email.producer.ts
│  │  ├─ queue-setup.ts
│  │  ├─ queue.constants.ts
│  │  └─ rabbitmq.ts
│  ├─ redis
│  │  └─ redis.ts
│  ├─ routes
│  │  └─ index.route.ts
│  ├─ scripts
│  │  ├─ seed-super-admin.ts
│  │  ├─ test-email.ts
│  │  └─ verify-smtp.ts
│  ├─ server.ts
│  ├─ shared
│  │  ├─ auth
│  │  │  ├─ controllers
│  │  │  │  ├─ logout-all.controller.ts
│  │  │  │  ├─ logout.controller.ts
│  │  │  │  ├─ refresh-token.controller.ts
│  │  │  │  ├─ revoke-session.controller.ts
│  │  │  │  └─ session-list.controller.ts
│  │  │  ├─ middlewares
│  │  │  │  ├─ auth.middleware.ts
│  │  │  │  └─ authorization.middleware.ts
│  │  │  ├─ models
│  │  │  │  └─ auth-session.model.ts
│  │  │  ├─ routes
│  │  │  │  └─ auth.routes.ts
│  │  │  ├─ services
│  │  │  │  ├─ logout-all.service.ts
│  │  │  │  ├─ logout.service.ts
│  │  │  │  ├─ otp.service.ts
│  │  │  │  ├─ refresh-token.service.ts
│  │  │  │  ├─ revoke-session.service.ts
│  │  │  │  ├─ session-list.service.ts
│  │  │  │  ├─ session.service.ts
│  │  │  │  └─ token.service.ts
│  │  │  ├─ types
│  │  │  │  └─ auth.types.ts
│  │  │  └─ utils
│  │  │     └─ token.utils.ts
│  │  ├─ constants
│  │  │  ├─ error-codes.ts
│  │  │  ├─ http-status.ts
│  │  │  ├─ otp-config.ts
│  │  │  └─ response-messages.ts
│  │  ├─ errors
│  │  │  └─ app-error.ts
│  │  ├─ logger
│  │  │  ├─ logger.ts
│  │  │  └─ loggers.ts
│  │  └─ utils
│  │     └─ api-response.ts
│  ├─ types
│  │  └─ express.d.ts
│  └─ utils
└─ tsconfig.json

```