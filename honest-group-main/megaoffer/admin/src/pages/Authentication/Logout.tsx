// import PropTypes from "prop-types";
// import React, { useEffect } from "react";
// import { Navigate } from "react-router-dom";

// import { logoutUser } from "../../slices/thunks";

// //redux
// import { useSelector, useDispatch } from "react-redux";

// import withRouter from "../../Components/Common/withRouter";
// import { createSelector } from "reselect";

// const Logout = () => {
//   const dispatch: any = useDispatch();


//   const logoutData = createSelector(
//     (state) => state.Login,
//     (isUserLogout) => isUserLogout.isUserLogout
//   );

//   // Inside your component
//   const isUserLogout = useSelector(logoutData);

//   useEffect(() => {
//     dispatch(logoutUser());
//   }, [dispatch]);

//   if (isUserLogout) {
//     return <Navigate to="/login" />;
//   }

//   return <React.Fragment></React.Fragment>;
// };

// Logout.propTypes = {
//   history: PropTypes.object,
// };


// export default withRouter(Logout);

import PropTypes from "prop-types";
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import withRouter from "../../Components/Common/withRouter";
import { logoutUser } from "../../slices/auth/login/thunk";

const Logout = () => {
  const dispatch: any = useDispatch();
  const [done, setDone] = useState(false);

  useEffect(() => {
    const performLogout = async () => {
      await dispatch(logoutUser()); // calls /api/admin/logout + clears localStorage
      setDone(true);
    };
    performLogout();
  }, [dispatch]);

  if (done) {
    return <Navigate to="/login" replace />;
  }

  return <React.Fragment></React.Fragment>;
};

Logout.propTypes = {
  history: PropTypes.object,
};

export default withRouter(Logout);