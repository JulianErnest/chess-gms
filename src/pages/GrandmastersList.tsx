import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from '../components/ui/pagination'
import { Loader2, AlertCircle } from 'lucide-react'
import { useGrandmasters } from '../hooks/useGrandmasters'
import type { Grandmaster } from '../services/chessApi'

function GrandmastersList() {
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  const { data, isLoading, error, isError } = useGrandmasters(currentPage, itemsPerPage)

  // Handle the case where data might be undefined
  const grandmasters: Grandmaster[] = data?.players || []
  const total = data?.total || 0
  const hasMore = data?.hasMore || false

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading Grandmasters...</span>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-8 w-8 mx-auto mb-4 text-destructive" />
        <p className="text-destructive">
          {error?.message || 'Failed to load grandmasters. Please try again.'}
        </p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No grandmasters found.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-2">Chess Grandmasters</h1>
        <p className="text-muted-foreground">
          Discover the world's top chess players
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {grandmasters.map((gm) => (
          <Link key={gm.username} to={`/player/${gm.username}`}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {gm.avatar ? (
                      <img 
                        src={gm.avatar} 
                        alt={`${gm.username} avatar`}
                        className="w-10 h-10 rounded-full object-cover border-2 border-muted"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center border-2 border-muted">
                        <span className="text-lg">♟️</span>
                      </div>
                    )}
                    <CardTitle className="text-lg">{gm.username}</CardTitle>
                  </div>
                  <Badge variant="secondary">{gm.title}</Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between">
                <div>
                  {gm.name && (
                    <p className="text-sm text-muted-foreground mb-2">
                      {gm.name}
                    </p>
                  )}
                  {gm.location && (
                    <p className="text-sm text-muted-foreground mb-1">
                      📍 {gm.location}
                    </p>
                  )}
                </div>
                {gm.followers && (
                  <p className="text-xs text-muted-foreground mt-auto">
                    👥 {gm.followers.toLocaleString()} followers
                  </p>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Pagination */}
      {total > itemsPerPage && (
        <div className="flex justify-center mt-8">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
              
              {/* Page numbers */}
              {Array.from({ length: Math.min(5, Math.ceil(total / itemsPerPage)) }, (_, i) => {
                const page = i + 1
                return (
                  <PaginationItem key={page}>
                    <PaginationLink
                      onClick={() => setCurrentPage(page)}
                      isActive={currentPage === page}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              })}
              
              <PaginationItem>
                <PaginationNext 
                  onClick={() => setCurrentPage(prev => Math.min(Math.ceil(total / itemsPerPage), prev + 1))}
                  className={!hasMore ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Results info */}
      <div className="text-center text-sm text-muted-foreground">
        Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, total)} of {total} grandmasters
      </div>
    </div>
  )
}

export { GrandmastersList }
