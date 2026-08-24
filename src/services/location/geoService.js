/**
 * Request device location via Browser Geolocation API
 * @returns {Promise<{latitude: number, longitude: number, accuracy: number, address?: string}>}
 */
export async function getCurrentDeviceLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    };

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        let address = '';
        try {
          address = await reverseGeocode(latitude, longitude);
        } catch (e) {
          address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        }

        resolve({
          latitude,
          longitude,
          accuracy: Math.round(accuracy),
          address,
        });
      },
      (error) => {
        let message = 'Unable to retrieve location.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = 'Location access was denied. You can manually tap on the map to set the rescue location.';
            break;
          case error.POSITION_UNAVAILABLE:
            message = 'Location information is currently unavailable.';
            break;
          case error.TIMEOUT:
            message = 'Location request timed out. Please try again or pick on map.';
            break;
          default:
            message = error.message;
        }
        reject(new Error(message));
      },
      options
    );
  });
}

/**
 * Reverse geocode latitude & longitude to a human-readable street address using OpenStreetMap Nominatim
 */
export async function reverseGeocode(latitude, longitude) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
      {
        headers: {
          'Accept-Language': 'en',
        },
      }
    );
    if (!res.ok) throw new Error('Geocoding response failed');
    const data = await res.json();
    if (data && data.display_name) {
      // Return a concise address (first 3 parts)
      const parts = data.display_name.split(', ');
      return parts.slice(0, 3).join(', ');
    }
    return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  } catch (error) {
    return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  }
}
