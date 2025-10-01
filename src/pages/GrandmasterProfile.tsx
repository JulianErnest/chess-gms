import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Loader2, ArrowLeft, Clock, Trophy, MapPin, AlertCircle, Zap, Timer, Target, Brain, Crown, Star, Sparkles } from 'lucide-react'
import { usePlayerData } from '../hooks/useGrandmasters'


function GrandmasterProfile() {
  const { username } = useParams<{ username: string }>()
  const [timeSinceLastOnline, setTimeSinceLastOnline] = useState<string>('')

  const { data: player, isLoading, error, isError } = usePlayerData(username || '')

  const isSpecialProfile = username?.toLowerCase() === 'julianErnest'

  // Update the time since last online every second
  useEffect(() => {
    if (!player?.last_online) return

    const updateTime = () => {
      const now = Date.now() / 1000
      const lastOnline = player.last_online!
      const diff = now - lastOnline

      const hours = Math.floor(diff / 3600)
      const minutes = Math.floor((diff % 3600) / 60)
      const seconds = Math.floor(diff % 60)

      setTimeSinceLastOnline(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      )
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)

    return () => clearInterval(interval)
  }, [player?.last_online])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading player data...</span>
      </div>
    )
  }

  if (isError || !player) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-8 w-8 mx-auto mb-4 text-destructive" />
        <p className="text-destructive mb-4">
          {error?.message || 'Player not found'}
        </p>
        <Link to="/">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Grandmasters
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className={`max-w-4xl mx-auto space-y-6 ${isSpecialProfile ? 'relative' : ''}`}>
      {isSpecialProfile && (
        <div className="absolute -top-4 -right-4 z-10">
          <Sparkles className="w-8 h-8 text-yellow-500 animate-pulse" />
        </div>
      )}
      
      <div className={`flex items-center space-x-4 ${isSpecialProfile ? 'p-4 rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-700' : ''}`}>
        <Link to="/">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div className="flex items-center space-x-4">
          <div className="relative">
            {isSpecialProfile && (
              <div className="absolute -top-2 -right-2 z-10">
                <Crown className="w-6 h-6 text-yellow-500" />
              </div>
            )}
            {player.avatar ? (
              <img 
                src={player.avatar} 
                alt={`${player.username} avatar`}
                className={`w-16 h-16 rounded-full object-cover border-2 ${isSpecialProfile ? 'border-yellow-400' : 'border-muted'}`}
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                  e.currentTarget.nextElementSibling?.classList.remove('hidden')
                }}
              />
            ) : null}
            <div className={`w-16 h-16 rounded-full bg-muted flex items-center justify-center border-2 ${player.avatar ? 'hidden' : ''} ${isSpecialProfile ? 'border-yellow-400' : 'border-muted'}`}>
              <span className="text-2xl">♟️</span>
            </div>
          </div>
          <div>
            <h1 className={`text-3xl font-bold flex items-center gap-2 ${isSpecialProfile ? 'text-yellow-700 dark:text-yellow-300' : ''}`}>
              {player.username}
              {isSpecialProfile && <Star className="w-6 h-6 text-yellow-500" />}
            </h1>
            <div className="flex items-center gap-2 mt-2">
              {player.title && (
                <Badge variant="secondary" className="text-lg px-3 py-1">
                  {player.title}
                </Badge>
              )}
            </div>
            {isSpecialProfile && (
              <div className="mt-3 p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-md border border-yellow-200 dark:border-yellow-700">
                <p className="text-sm text-yellow-700 dark:text-yellow-300 font-medium">
                  🎉 Welcome to your own profile! Thanks for building this amazing chess app! 🚀
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Trophy className="w-5 h-5 mr-2" />
              Player Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {player.name && (
              <div>
                <p className="text-sm text-muted-foreground">Full Name</p>
                <p className="font-medium">{player.name}</p>
              </div>
            )}
            
            {player.location && (
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                <span>{player.location}</span>
              </div>
            )}

            {player.followers && (
              <div>
                <p className="text-sm text-muted-foreground">Followers</p>
                <p className="font-medium">{player.followers.toLocaleString()}</p>
              </div>
            )}

            {player.joined && (
              <div>
                <p className="text-sm text-muted-foreground">Joined</p>
                <p className="font-medium">
                  {new Date(player.joined * 1000).toLocaleDateString()}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Last Online
            </CardTitle>
          </CardHeader>
          <CardContent>
            {player.last_online ? (
              <div className="text-center">
                <div className="text-3xl font-mono font-bold text-primary mb-2">
                  {timeSinceLastOnline}
                </div>
                <p className="text-sm text-muted-foreground">
                  Time since last activity
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Last seen: {new Date(player.last_online * 1000).toLocaleString()}
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground">No online activity data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Ratings Card */}
      {(player.blitz_rating || player.rapid_rating || player.bullet_rating || player.classical_rating || player.puzzle_rating) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Chess Ratings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {player.blitz_rating && (
                <div className="text-center p-3 bg-secondary/50 rounded-lg">
                  <Zap className="w-6 h-6 mx-auto mb-2 text-yellow-600" />
                  <p className="text-sm text-muted-foreground">Blitz</p>
                  <p className="text-xl font-bold">{player.blitz_rating}</p>
                </div>
              )}
              
              {player.rapid_rating && (
                <div className="text-center p-3 bg-secondary/50 rounded-lg">
                  <Timer className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                  <p className="text-sm text-muted-foreground">Rapid</p>
                  <p className="text-xl font-bold">{player.rapid_rating}</p>
                </div>
              )}
              
              {player.bullet_rating && (
                <div className="text-center p-3 bg-secondary/50 rounded-lg">
                  <Zap className="w-6 h-6 mx-auto mb-2 text-red-600" />
                  <p className="text-sm text-muted-foreground">Bullet</p>
                  <p className="text-xl font-bold">{player.bullet_rating}</p>
                </div>
              )}
              
              {player.classical_rating && (
                <div className="text-center p-3 bg-secondary/50 rounded-lg">
                  <Trophy className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                  <p className="text-sm text-muted-foreground">Classical</p>
                  <p className="text-xl font-bold">{player.classical_rating}</p>
                </div>
              )}
              
              {player.puzzle_rating && (
                <div className="text-center p-3 bg-secondary/50 rounded-lg">
                  <Brain className="w-6 h-6 mx-auto mb-2 text-green-600" />
                  <p className="text-sm text-muted-foreground">Puzzle</p>
                  <p className="text-xl font-bold">{player.puzzle_rating}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {player.is_streamer && player.twitch_url && (
        <Card>
          <CardHeader>
            <CardTitle>Streaming</CardTitle>
          </CardHeader>
          <CardContent>
            <a 
              href={player.twitch_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Watch on Twitch →
            </a>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export { GrandmasterProfile }
