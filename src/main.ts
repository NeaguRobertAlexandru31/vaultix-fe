import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { configureAmplify } from './app/core/utils/amplify.config';

configureAmplify();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
