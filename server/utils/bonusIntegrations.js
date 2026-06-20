const axios = require('axios');


async function getYouTubeVideos(placeName, maxResults = 6) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey || apiKey === 'your_youtube_api_key_here') {
    return { available: false, videos: [] };
  }

  try {
    const { data } = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part: 'snippet',
        q: `${placeName} travel guide`,
        type: 'video',
        maxResults,
        safeSearch: 'strict',
        key: apiKey,
      },
    });

    const videos = (data.items || []).map((item) => ({
      videoId: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails?.medium?.url,
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
    }));

    return { available: true, videos };
  } catch (err) {
    console.error('YouTube API error:', err.response?.data?.error?.message || err.message);
    return { available: false, videos: [], error: 'YouTube data temporarily unavailable' };
  }
}


async function getGoogleMapsData(lat, lon, placeName) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
    return { available: false };
  }

  const embedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(
    placeName
  )}&center=${lat},${lon}&zoom=11`;
  const viewUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;

  let pointsOfInterest = [];
  try {
    const { data } = await axios.get(
      'https://maps.googleapis.com/maps/api/place/nearbysearch/json',
      {
        params: {
          location: `${lat},${lon}`,
          rankby: 'prominence',
          radius: 8000,
          key: apiKey,
        },
      }
    );
    pointsOfInterest = (data.results || []).slice(0, 6).map((p) => ({
      name: p.name,
      address: p.vicinity,
      rating: p.rating,
      types: p.types,
    }));
  } catch (err) {
    console.error('Google Places API error:', err.response?.data?.error_message || err.message);
  }

  return { available: true, embedUrl, viewUrl, pointsOfInterest };
}

module.exports = { getYouTubeVideos, getGoogleMapsData };
