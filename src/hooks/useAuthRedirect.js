import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export function useAuthRedirect(isAuthedFn, to) {
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthedFn()) navigate(to, { replace: true });
  }, [navigate, isAuthedFn, to]);
}
