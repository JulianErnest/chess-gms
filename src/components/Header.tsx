import { Link } from 'react-router-dom'
import { ModeToggle } from './mode-toggle'

export function Header() {
  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <div className="text-2xl">♟️</div>
          <h1 className="text-2xl font-bold">Chess Grandmasters</h1>
        </Link>
        <ModeToggle />
      </div>
    </header>
  )
}
