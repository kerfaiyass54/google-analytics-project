import 'dotenv/config';
import { Environment } from './config/Environment.js';
import { Application } from './app/Application.js';

const environment = new Environment(process.env);
const application = new Application(environment);

await application.start();
