export interface Grandmaster {
  username: string
  title: string
  name?: string
  location?: string
  country?: string
  last_online?: number
  joined?: number
  followers?: number
  avatar?: string
}

export interface PlayerData {
  username: string
  name?: string
  title?: string
  location?: string
  country?: string
  last_online?: number
  joined?: number
  followers?: number
  is_streamer?: boolean
  twitch_url?: string
  avatar?: string
  // Rating information
  blitz_rating?: number
  rapid_rating?: number
  bullet_rating?: number
  classical_rating?: number
  puzzle_rating?: number
}

export interface GrandmastersResponse {
  players: Grandmaster[]
  total: number
  page: number
  hasMore: boolean
}

export interface PlayerStats {
  chess_blitz: {
    last: {
      rating: number
    }
  }
  chess_rapid: {
    last: {
      rating: number
    }
  }
  chess_bullet: {
    last: {
      rating: number
    }
  }
  chess_daily: {
    last: {
      rating: number
    }
  }
  tactics: {
    highest: {
      rating: number
    }
  }
}

// Fetch list of GM usernames
export const fetchGrandmasterUsernames = async (): Promise<string[]> => {
  const response = await fetch('https://api.chess.com/pub/titled/GM')
  if (!response.ok) {
    throw new Error('Failed to fetch grandmasters')
  }
  const data = await response.json()
  return data.players || []
}

// Fetch player stats (ratings)
export const fetchPlayerStats = async (username: string): Promise<PlayerStats> => {
  const response = await fetch(`https://api.chess.com/pub/player/${username}/stats`)
  if (!response.ok) {
    return {} as PlayerStats // Stats might not be available for all players
  }
  return response.json()
}

// Fetch individual player data
export const fetchPlayerData = async (username: string): Promise<PlayerData> => {
  const [playerResponse, statsResponse] = await Promise.allSettled([
    fetch(`https://api.chess.com/pub/player/${username}`),
    fetchPlayerStats(username)
  ])

  if (playerResponse.status === 'rejected') {
    throw new Error(`Failed to fetch player data for ${username}`)
  }

  const playerData = await playerResponse.value.json()
  const stats = statsResponse.status === 'fulfilled' ? await statsResponse.value : null

  // Extract rating information from stats
  const ratings = {
    blitz_rating: stats?.chess_blitz?.last?.rating,
    rapid_rating: stats?.chess_rapid?.last?.rating,
    bullet_rating: stats?.chess_bullet?.last?.rating,
    classical_rating: stats?.chess_daily?.last?.rating,
    puzzle_rating: stats?.tactics?.highest?.rating
  }

  return {
    ...playerData,
    ...ratings
  }
}

// Fetch paginated grandmasters with detailed data
export const fetchGrandmasters = async (
  page: number = 1,
  limit: number = 20
): Promise<GrandmastersResponse> => {
  try {
    // First, get all usernames
    const usernames = await fetchGrandmasterUsernames()
    const total = usernames.length
    
    // Calculate pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const pageUsernames = usernames.slice(startIndex, endIndex)
    
    // Fetch detailed data for this page
    const grandmasterPromises = pageUsernames.map(async (username: string) => {
      try {
        const playerData = await fetchPlayerData(username)
        return {
          username,
          title: 'GM',
          name: playerData.name,
          location: playerData.location,
          country: playerData.country,
          last_online: playerData.last_online,
          joined: playerData.joined,
          followers: playerData.followers,
          avatar: playerData.avatar
        }
      } catch (err) {
        console.warn(`Failed to fetch data for ${username}`, err)
        return {
          username,
          title: 'GM'
        }
      }
    })
    
    let players = await Promise.all(grandmasterPromises)
    
    try {
      const myProfileData = await fetchPlayerData('julianErnest')
      const myProfile = {
        username: 'julianErnest',
        title: 'TGM (The Grandest Master)', // Not a GM, but the creator!
        name: myProfileData.name,
        location: myProfileData.location,
        country: myProfileData.country,
        last_online: myProfileData.last_online,
        joined: myProfileData.joined,
        followers: myProfileData.followers,
        avatar: myProfileData.avatar
      }
      players = [myProfile, ...players]
    } catch (err) {
      console.warn('Failed to fetch julianErnest profile', err)
      // If we can't fetch the profile, just continue without it
    }
    
    return {
      players,
      total,
      page,
      hasMore: endIndex < total
    }
  } catch (error) {
    console.warn('Failed to fetch grandmasters', error)
    throw new Error('Failed to fetch grandmasters')
  }
}
