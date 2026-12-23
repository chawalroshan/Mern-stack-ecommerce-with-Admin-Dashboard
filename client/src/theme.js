import { createTheme } from '@mui/material/styles';

// index.css sets Montserrat on the storefront body, but Material UI ships
// Roboto as its default, so MUI Typography, Chips, Tabs and Buttons rendered
// in a second typeface. Pin MUI's typography to the storefront face and its
// primary color to the NepMart red so components match the rest of the site.
const theme = createTheme({
  typography: {
    fontFamily: '"Montserrat", sans-serif',
  },
  palette: {
    primary: {
      main: '#ff5252',
    },
  },
});

export default theme;
