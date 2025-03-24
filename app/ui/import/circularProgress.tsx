// Imports
import * as React from 'react';
import CircularProgress, {
    CircularProgressProps,
} from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { oswald, roboto } from '../fonts';

// Source : https://mui.com/material-ui/react-progress/?srsltid=AfmBOooL-Ydh4BKacJuLa6Vi8BZtQNBjdtLMlyr_aGYGDi26QQkVDJxZ
export function CircularProgressWithLabel(
    props: CircularProgressProps & { value: number },
) {
    return (
        <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            <CircularProgress
                variant="determinate"
                {...props}
                size={"100px"}
                color='inherit'
            />
            <Box
                sx={{
                    top: 0,
                    left: 0,
                    bottom: 0,
                    right: 0,
                    position: 'absolute',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Typography
                    variant="caption"
                    component="div"
                    sx={{ fontSize: "18px" }}
                >{`${Math.round(props.value)}%`}</Typography>
            </Box>
        </Box>
    );
}