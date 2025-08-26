import { Router, Route } from 'preact-iso'
import { Sidebar } from './components/Sidebar'
import { Dashboard } from './pages/Dashboard'
import { ConfigEditor } from './pages/ConfigEditor'
import './app.css'

export function App() {
  return (
    <div class="app">
      <Sidebar />
      <main class="main-content">
        <Router>
          <Route path="/" component={Dashboard} />
          <Route path="/config" component={ConfigEditor} />
        </Router>
      </main>
    </div>
  )
}
