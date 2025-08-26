import { render } from 'preact'
import { LocationProvider } from 'preact-iso'
import './index.css'
import { App } from './app'
import { TranslateProvider } from '@denysvuika/preact-translate'

render(
  <LocationProvider>
    <TranslateProvider lang="en" root="assets">
      <App />
    </TranslateProvider>
  </LocationProvider>, 
  document.getElementById('app')!
)
