import { useEffect, useState } from "react";
import { getLoggedInUser } from "../../helpers/api_helper";

const useProfile = () => {
  const [userProfile, setUserProfile] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const sessionUser = getLoggedInUser();

    if (sessionUser?.user?.token) {
      setUserProfile(sessionUser.user);
      setToken(sessionUser.user.token);
      setLoading(false);
    } else {
      setUserProfile(null);
      setToken(null);
      setLoading(false);
    }
  }, []);

  return { userProfile, token, loading };
};

export { useProfile };
