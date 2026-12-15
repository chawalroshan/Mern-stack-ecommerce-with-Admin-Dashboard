import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import helmet from 'helmet';
import connectDB from './config/connectDB.js';
import userRouter from './routes/user.route.js';
import categoryRouter from './routes/category.route.js';
import productRouter from './routes/product.route.js'
import cartRouter from './routes/cart.route.js';
import myListRouter from './routes/myList.route.js';
import addressRouter from './routes/address.route.js';
import homeSliderRouter from './routes/homeSlider.route.js';
import orderRouter from './routes/order.route.js';
import notificationRouter from './routes/notification.route.js';
import paymentRouter from './routes/payment.route.js';
import recommendationRouter from './routes/recommendation.route.js';
import assistantRouter from './routes/assistant.route.js';
import settingsRouter from './routes/settings.route.js';
import newsletterRouter from './routes/newsletter.route.js';
import blogRouter from './routes/blog.route.js';


const PORT = process.env.PORT || 8000; 

const app = express();

// Render/Vercel sit in front of the app, so trust one proxy hop for req.ip
// (rate limiting) and the secure-cookie detection.
app.set('trust proxy', 1);

// First-party frontends. Anything else is rejected for CORS and, more
// importantly, for cross-origin state-changing requests.
const DEFAULT_ORIGINS = [
    'https://mern-ecommerce-client.vercel.app',
    'https://mern-ecommerce-admin.vercel.app',
];
const DEV_ORIGINS = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
];
const envOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const allowedOrigins = new Set([
    ...DEFAULT_ORIGINS,
    ...envOrigins,
    ...(process.env.NODE_ENV === 'production' ? [] : DEV_ORIGINS),
]);

app.use(cors({
    origin(origin, callback) {
        // No Origin header: curl, server-to-server, native apps.
        if (!origin) return callback(null, true);
        return callback(null, allowedOrigins.has(origin));
    },
    credentials: true
}));

// CORS only hides the response; the request would still run. Refuse
// cross-origin writes outright so a hostile page cannot use the session
// cookies to place orders or change the catalogue.
app.use((request, response, next) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
        return next();
    }

    const origin = request.headers.origin;

    if (!origin || allowedOrigins.has(origin)) {
        return next();
    }

    return response.status(403).json({
        message: 'Origin not allowed',
        error: true,
        success: false
    });
});

app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));
app.use(helmet({
    crossOriginResourcePolicy: false
}));

app.get('/', (request, response) => {
    response.json({
        message: "server is running " + PORT
    });
});

// eSewa Configuration //Later we will serve it from .env 
const esewaConfig = {
  merchantId: "EPAYTEST", // Replace with your eSewa Merchant ID
  successUrl: "http://localhost:5173/payment-success", //Replace with front-end success route page
  failureUrl: "http://localhost:5173/payment-failure", //Replace with front-end failure route page
  esewaPaymentUrl: "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
  secret: "8gBm/:&EnhH.1/q",
};


app.use('/api/user',userRouter)
app.use('/api/category',categoryRouter)
app.use('/api/product',productRouter)
app.use('/api/cart',cartRouter)
app.use('/api/myList', myListRouter)
app.use('/api/address',addressRouter)
app.use('/api/homeSlider',homeSliderRouter)
// Client + admin call this router as /api/sliders; keep the old path as an alias.
app.use('/api/sliders',homeSliderRouter)
app.use('/api/orders', orderRouter)
app.use('/api/notifications', notificationRouter)
app.use('/api/payment', paymentRouter)
app.use('/api/recommendations', recommendationRouter);
app.use('/api/assistant', assistantRouter);
app.use('/api/site', settingsRouter);
app.use('/api/newsletter', newsletterRouter);
app.use('/api/blog', blogRouter);

// Malformed JSON and rejected uploads should come back as JSON 400s, not an
// HTML stack trace that leaks server paths.
app.use((error, request, response, next) => {
    if (response.headersSent) return next(error);

    const status = error.statusCode
        || (error.type === 'entity.parse.failed' ? 400 : 0)
        || (error.code === 'LIMIT_FILE_SIZE' ? 400 : 0)
        || 500;

    if (status >= 500) console.error(error);

    return response.status(status).json({
        message: status >= 500 ? 'Something went wrong' : (error.message || 'Invalid request'),
        error: true,
        success: false
    });
});

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log('Server is running on port', PORT);
    });
});