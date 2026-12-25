import { useEffect, useState } from 'react';
import { api } from './api';

// Loads data when a screen opens. All the screens share this.
// While it is loading, both data and error are null.
export function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false; // the user may leave before the answer arrives
    api(path)
      .then((answer) => { if (!ignore) setData(answer); })
      .catch((err) => { if (!ignore) setError(err); });
    return () => { ignore = true; }; // runs when the user leaves the screen
  }, [path]);

  return { data, setData, error };
}
