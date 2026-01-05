import { useState } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Collapse from "@mui/material/Collapse";
import { styled, useTheme } from "@mui/system";
import { useDispatch } from "react-redux";
import { AuthFooter, MainCard, Input, Btn, AutoComplete } from "@/common";
import Logo from "@/layout/logo";
import { loginUser } from "@/redux/slices/authSlice";
import { showToast, setLoader } from "@/redux/slices/commonSlice";
import { useLoginMutation } from "@/services/authServices";
import { loginValidationSchema } from "@/utilities/validation";
import { localStorageKeys } from "@/utilities/constant";
import { parseError } from "@/utilities/utils";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import imagePaths from "@/utilities/imagePaths";
import athLot from "@/assets/dot-lottie/lottie/login_3.lottie";
console.log("image", imagePaths.Bg);

const PageContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  minHeight: "100vh",
  width: "100vw",
  // backgroundColor: "#f2f3f3",
  // backgroundImage:
  //   "radial-gradient(at 50% 100%, rgba(255,255,255,0.50) 0%, rgba(0,0,0,0.50) 100%), linear-gradient(to bottom, rgba(255,255,255,0.25) 0%, rgba(0,0,0,0.25) 100%)",
  // backgroundBlendMode: "screen, overlay",
  backgroundImage: `url(${imagePaths.Bg})`,
  backgroundRepeat: "no-repeat",
  backgroundSize: "cover",
  backgroundPosition: "center",
  alignItems: "center",
  padding: theme.spacing(2),
  paddingTop: 0,
  boxSizing: "border-box",
}));

const LogoWrapper = styled(Box)(({ theme }) => ({
  alignSelf: "flex-start",
  marginLeft: theme.spacing(3),
  marginTop: theme.spacing(3),
  marginBottom: theme.spacing(3),
}));

const LoginCardWrapper = styled(Box)(({ theme }) => ({
  flexGrow: 1,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  width: "100%",
}));

const IllustrationSection = styled(Box)(({ theme }) => ({
  flex: 1,
  backgroundImage: "linear-gradient(to right, #ec77ab 0%, #7873f5 100%)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: theme.spacing(4),
  position: "relative",
  overflow: "hidden",
  [theme.breakpoints.down("md")]: {
    minHeight: "200px",
  },
}));

const FormSection = styled(Box)(({ theme }) => ({
  flex: 1,
  padding: theme.spacing(6),
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  backgroundColor: "#ffffff",
  [theme.breakpoints.down("md")]: {
    padding: theme.spacing(4),
  },
}));

const initialState = {
  username: "test",
  password: "test1",
  divison: {},
  finYear: null,
  token: "",
  userDetails: "",
  userType: "",
  divData: [],
  errors: {},
};

const Login = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const [login] = useLoginMutation();
  const [state, setState] = useState(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLoginAction = async (event) => {
    dispatch(setLoader(true));
    event.preventDefault();
    setIsSubmitting(true);
    sessionStorage.setItem(localStorageKeys.access_token, state?.token ?? "");
    sessionStorage.setItem(
      localStorageKeys.user_details,
      JSON.stringify(state?.userDetails ?? {})
    );
    sessionStorage.setItem(localStorageKeys.user_type, state?.userType ?? "");
    sessionStorage.setItem(
      localStorageKeys.div,
      JSON.stringify(state?.divison ?? {})
    );
    sessionStorage.setItem(localStorageKeys.fin, state?.finYear ?? null);
    if (state.divison && state.finYear) {
      dispatch(
        loginUser({
          access_token: state?.token ?? "",
          user_details: state?.userDetails ?? {},
          user_type: state?.userType ?? "",
          fin_year: state?.finYear ?? null,
          div: state?.divison ?? null,
        })
      );

      dispatch(showToast({ message: "Login Successful" }));
    }
    setTimeout(() => {
      dispatch(setLoader(false));
    }, 300);
  };

  const handleNext = async (e) => {
    dispatch(setLoader(true));
    e.preventDefault();
    const { username = "", password = "" } = state;

    try {
      const validationRes = await loginValidationSchema.validate(
        { username, password },
        { abortEarly: false }
      );
      if (validationRes) {
        const res = await login({ username, password }).unwrap();
        const { tokenString, userType, divisions, ...rest } = res ?? {};
        setState({
          ...state,
          token: tokenString,
          userDetails: rest,
          userType: userType,
          divData: divisions,
        });
      }
    } catch (err) {
      const errObj = parseError(err);
      setState({
        ...state,
        errors: errObj,
      });
      if (Object.keys(errObj).length === 0) {
        dispatch(
          showToast({
            message: err.error || err?.message || "Something Went Wrong",
            alert: { variant: "filled", color: "error" },
          })
        );
      }
    } finally {
      dispatch(setLoader(false));
    }
  };

  const handleOnChange = (name, value) => {
    setState({
      ...state,
      [name]: value,
      errors: { ...state.errors, [name]: "" },
    });
  };

  const handleKeyUp = (event) => {
    if (event.key === "Enter") {
      handleLoginAction(event);
    }
  };

  const getDisabled = () => state.divData.length > 0;

  return (
    <PageContainer>
      <LogoWrapper>
        <Logo />
      </LogoWrapper>

      <LoginCardWrapper>
        <MainCard
          sx={{
            display: "flex",
            overflow: "hidden",
            boxShadow: theme.shadows[10],
            maxWidth: "900px",
            width: "100%",
            minHeight: { sm: "470px", xs: "320px" },
            animation: "fadeInScale 0.8s ease-out forwards",
            "@keyframes fadeInScale": {
              "0%": { opacity: 0, transform: "scale(0.9)" },
              "100%": { opacity: 1, transform: "scale(1)" },
            },
            [theme.breakpoints.down("sm")]: {
              flexDirection: "column",
              maxWidth: "400px",
            },
            filter: "drop-shadow(0px 3px 8px rgba(0, 0, 0, 0.2))",
          }}
          content={false}
          border={false}
          boxShadow
        >
          <IllustrationSection>
            <DotLottieReact src={athLot} loop autoplay />
          </IllustrationSection>
          <FormSection>
            <form onSubmit={handleLoginAction} onKeyUp={(e) => handleKeyUp(e)}>
              {/* Using Stack for vertical spacing within the form */}
              <Stack spacing={3}>
                <Stack
                  direction="column"
                  justifyContent="space-between"
                  alignItems="baseline"
                  sx={{ mb: { xs: -0.5, sm: 0.5 } }}
                >
                  <Typography variant="h2" fontFamily="Macondo">
                    Login
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "0.9rem",
                      fontWeight: 400,
                      fontFamily: "poppins",
                      display: "inline-block",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      color: "#333",
                      animation:
                        "fadeInUp 0.6s ease-in-out, typingLetters 2.5s steps(40, end)",
                      "@keyframes fadeInUp": {
                        from: { opacity: 0, transform: "translateY(10px)" },
                        to: { opacity: 1, transform: "translateY(0)" },
                      },
                      "@keyframes typingLetters": {
                        from: { width: "0ch" },
                        to: { width: "38ch" }, // adjust based on message
                      },
                    }}
                  >
                    Welcome back 👋 Let’s get you signed in.
                  </Typography>
                </Stack>

                <Stack spacing={2}>
                  <Input
                    placeholder="Enter Username"
                    value={state.username}
                    onChange={(event) =>
                      handleOnChange("username", event.target.value)
                    }
                    error={(state.errors && state.errors["username"]) || ""}
                    disabled={getDisabled()}
                  />
                  <Input
                    placeholder="Enter Password"
                    type="password"
                    value={state.password}
                    onChange={(event) =>
                      handleOnChange("password", event.target.value)
                    }
                    error={(state.errors && state.errors["password"]) || ""}
                    disabled={getDisabled()}
                  />

                  <Btn
                    title="Next"
                    onClick={handleNext}
                    disabled={getDisabled()}
                  />
                </Stack>

                <Collapse
                  in={getDisabled()}
                  timeout={{ enter: 300, exit: 200 }}
                  style={{ width: "100%" }}
                >
                  <Stack spacing={2}>
                    <AutoComplete
                      placeholder="Select Division"
                      data={state.divData}
                      idKey="divisionId"
                      labelKey="divisionName"
                      value={state?.divison?.divisionId}
                      returnObj
                      onChange={(e) => handleOnChange("divison", e)}
                    />
                    <AutoComplete
                      placeholder="Select Fin year"
                      data={state?.divison?.financialYears}
                      idKey="financialYearId"
                      labelKey="financialYearName"
                      type="finYear"
                      disabled={!state.divison}
                      value={state.finYear}
                      onChange={(e) => handleOnChange("finYear", e)}
                    />
                    <Btn
                      title="Login"
                      disabled={
                        isSubmitting || !state.divison || !state.finYear
                      }
                      onClick={handleLoginAction}
                    />
                  </Stack>
                </Collapse>
              </Stack>
            </form>
          </FormSection>
        </MainCard>
      </LoginCardWrapper>

      <Box sx={{ alignSelf: "stretch" }}>
        <AuthFooter />
      </Box>
    </PageContainer>
  );
};

export default Login;
