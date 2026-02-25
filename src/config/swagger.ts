import swaggerJsdoc from "swagger-jsdoc";
import path from "path";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Real Estate Platform API",
      version: "1.0.0",
      description:
        "RESTful backend for a real-estate platform supporting Buyers, Sellers (Builders), and Admins. " +
        "All protected routes require a Bearer JWT token.",
    },
    servers: [{ url: "/api", description: "development" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
      schemas: {
        ApiError: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string" },
            code: { type: "integer" },
          },
        },
        UserRegister: {
          type: "object",
          required: ["name", "email", "password", "role"],
          properties: {
            name: { type: "string", example: "Priyanshu Tiwari" },
            email: {
              type: "string",
              format: "email",
              example: "priyanshu@gmail.com",
            },
            password: {
              type: "string",
              format: "password",
              example: "root@123",
            },
            role: {
              type: "string",
              enum: ["buyer", "seller"],
              example: "buyer",
            },
          },
        },
        UserLogin: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string", format: "password" },
          },
        },
        UserResponse: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            email: { type: "string" },
            role: { type: "string", enum: ["buyer", "seller", "admin"] },
            isPaid: { type: "boolean" },
            isBlocked: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            token: { type: "string" },
            user: { $ref: "#/components/schemas/UserResponse" },
          },
        },
        PropertyCreate: {
          type: "object",
          required: [
            "title",
            "price",
            "city",
            "locality",
            "state",
            "configuration",
          ],
          properties: {
            title: { type: "string", example: "Luxury 3BHK in Worli" },
            price: { type: "number", example: 12500000 },
            configuration: { type: "string", example: "3BHK" },
            city: { type: "string", example: "Mumbai" },
            locality: { type: "string", example: "Worli" },
            state: { type: "string", example: "Maharashtra" },
            budgetMin: { type: "number", example: 10000000 },
            budgetMax: { type: "number", example: 15000000 },
            possessionDate: {
              type: "string",
              format: "date",
              example: "2026-06-30",
            },
            amenities: {
              type: "array",
              items: { type: "string" },
              example: ["Pool", "Gym"],
            },
            sampleFlatVideoUrl: {
              type: "string",
              example: "https://example.com/v1.mp4",
            },
            localityVideoUrl: {
              type: "string",
              example: "https://example.com/v2.mp4",
            },
            isPremium: { type: "boolean", example: false },
            lat: { type: "number", example: 19.076 },
            lng: { type: "number", example: 72.8777 },
          },
        },
        PropertyResponse: {
          type: "object",
          properties: {
            _id: { type: "string" },
            title: { type: "string" },
            price: { type: "number" },
            configuration: { type: "string" },
            city: { type: "string" },
            locality: { type: "string" },
            state: { type: "string" },
            budgetMin: { type: "number" },
            budgetMax: { type: "number" },
            possessionDate: { type: "string", format: "date" },
            amenities: { type: "array", items: { type: "string" } },
            sampleFlatVideoUrl: { type: "string" },
            localityVideoUrl: { type: "string" },
            isPremium: { type: "boolean" },
            status: {
              type: "string",
              enum: ["pending", "approved", "rejected"],
            },
            sellerId: { type: "string" },
            lat: { type: "number" },
            lng: { type: "number" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        AppointmentCreate: {
          type: "object",
          required: ["propertyId", "type", "scheduledAt"],
          properties: {
            propertyId: { type: "string", example: "64f1234..." },
            type: {
              type: "string",
              enum: ["video_call", "site_visit"],
              example: "video_call",
            },
            scheduledAt: {
              type: "string",
              format: "date-time",
              example: "2026-03-15T10:30:00Z",
            },
          },
        },
        AppointmentResponse: {
          type: "object",
          properties: {
            _id: { type: "string" },
            buyerId: { type: "string" },
            sellerId: { type: "string" },
            propertyId: { type: "string" },
            type: { type: "string" },
            status: {
              type: "string",
              enum: ["scheduled", "completed", "cancelled"],
            },
            scheduledAt: { type: "string", format: "date-time" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        FavoritesResponse: {
          type: "object",
          properties: {
            buyerId: { type: "string" },
            properties: {
              type: "array",
              items: { $ref: "#/components/schemas/PropertyResponse" },
            },
          },
        },
        NotificationResponse: {
          type: "object",
          properties: {
            _id: { type: "string" },
            userId: { type: "string" },
            message: { type: "string" },
            type: { type: "string", enum: ["email", "sms", "whatsapp"] },
            read: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        PaymentMock: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            message: { type: "string" },
            txnId: { type: "string" },
          },
        },
      },
    },
  },
  // swagger-jsdoc reads JSDoc from TS source while running under ts-node;
  // after `npm run build` the compiled JS lives in dist/ – point there for prod.
  apis: [
    path.resolve(__dirname, "..", "app.ts"),
    path.resolve(__dirname, "..", "routes", "*.ts"),
    path.resolve(__dirname, "..", "routes", "*.js"),
  ],
};

const swaggerSpec = swaggerJsdoc(options) as any;
export default swaggerSpec;
