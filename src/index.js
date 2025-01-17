import React from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import useLayout from "./useLayout";

export default ({ children, ...props }) => {

  const containerRef = React.useRef();
  const form = props.form || {};
  const {
    ready,
    layout,
    level,
    area,
    fontSize
  } = useLayout({ containerRef });

  // order: 1
  const [title, setTitle] = React.useState(props.title?.value || props.title);
  const [titleAlignSelf, setTitleAlignSelf] = React.useState(props.title?.alignSelf || props.titleAlignSelf);

  // order: 2
  const [description, setDescription] = React.useState(props.description?.value || props.description);
  const [descriptionAlignSelf, setDescriptionAlignSelf] = React.useState(props.description?.alignSelf || props.descriptionAlignSelf);

  // order: 3
  const [progress, setProgress] = React.useState(props.progress?.value || props.progress);
  const [progressAlignSelf, setProgressAlignSelf] = React.useState(props.progress?.alignSelf || props.progressAlignSelf);

  // order: 4
  const [contentAlignSelf, setContentAlignSelf] = React.useState(props.layout?.content?.alignSelf || props.layout?.contentAlignSelf || 'stretch');
  const [contentFlexGrow, setContentFlexGrow] = React.useState(props.layout?.content?.flexGrow || props.layout?.contentFlexGrow || undefined);
  const [contentOverflow, setContentOverflow] = React.useState(props.layout?.content?.overflow || props.layout?.contentOverflow || 'visible');

  // order: 5
  const [controls, setControls] = React.useState(props.controls || []);
  const [controlsAlignSelf, setControlsAlignSelf] = React.useState(props.controls?.alignSelf || props.controlsAlignSelf);

  const [containerJustifyContent, setContainerJustifyContent] = React.useState(props.layout?.container?.justifyContent || props.layout?.containerJustifyContent || 'center');
  const [containerAlignItems, setContainerAlignItems] = React.useState(props.layout?.container?.alignItems || props.layout?.containerAlignItems || 'flex-start');
  const [containerRowGap, setContainerRowGap] = React.useState(props.layout?.container?.rowGap || props.layout?.containerRowGap || 3);
  const [containerColor, setContainerColor] = React.useState(props.layout?.container?.color || props.layout?.containerColor || 'inherit');
  const [containerBackgroundColor, setContainerBackgroundColor] = React.useState(props.layout?.container?.backgroundColor || props.layout?.containerBackgroundColor || 'inherit');
  const [containerOverflow, setContainerOverflow] = React.useState(props.layout?.container?.overflow || props.layout?.containerOverflow || 'visible');

  // console.log(containerColor,containerBackgroundColor);

  // React.useEffect(() => {
  //     // setDescription(`layout: ${layout} level: ${level} area: ${area} font:${fontSize}`);
  // }, [layout, level, area, fontSize]);

  React.useEffect(() => {
    // form exports
    form.setTitle = value => setTitle(value);
    form.setDescription = value => setDescription(value);
    form.setProgress = value => setProgress(value);
    form.setControls = value => setControls(value);
    form.setContainerJustifyContent = value => setContainerJustifyContent(value);
    form.setContainerAlignItems = value => setContainerAlignItems(value);
    form.setContainerRowGap = value => setContainerRowGap(value);
    form.setContainerColor = value => setContainerColor(value);
    form.setContainerBackgroundColor = value => setContainerBackgroundColor(value);
    form.setContainerOverflow = value => setContainerOverflow(value);
    form.setContentAlignSelf = value => setContentAlignSelf(value);
    form.setContentFlexGrow = value => setContentFlexGrow(value);
    form.setContentOverflow = value => setContentOverflow(value);
    form.setTitleAlignSelf = value => setTitleAlignSelf(value);
    form.setDescriptionAlignSelf = value => setDescriptionAlignSelf(value);
    form.setProgressAlignSelf = value => setProgressAlignSelf(value);
    form.setControlsAlignSelf = value => setControlsAlignSelf(value);

  }, []);

  const padding = React.useCallback((theme, side) => {
    if (layout === 'horizontal') {
      switch (side) {
        case 'left':
        case 'right':
          return theme.spacing(area * level * 2);
        default:
          return theme.spacing(area);
      }
    }
    else if (layout === 'vertical') {
      switch (side) {
        case 'top':
        case 'bottom':
          return theme.spacing(area * level);
        default:
          return theme.spacing(area);
      }
    }
    else return theme.spacing(area);
  });

  return (
    ready && <Box ref={containerRef} className='.form-container'
      sx={{
        // backgroundColor: "gold",
        height: "100%",
        position: "relative",
        boxSizing: "border-box",

        paddingLeft: (theme) => padding(theme, 'left'),
        paddingRight: (theme) => padding(theme, 'right'),

        paddingTop: (theme) => padding(theme, 'top'),
        paddingBottom: (theme) => padding(theme, 'bottom'),

        display: "flex",
        flexDirection: "column",
        justifyContent: containerJustifyContent,
        alignItems: containerAlignItems,
        rowGap: (theme) => theme.spacing(containerRowGap),
        color: containerColor,
        backgroundColor: containerBackgroundColor,
        overflow: containerOverflow,
        // columnGap: (theme) => theme.spacing(30)
      }}>

      {/* <Box sx={{
                backgroundColor: "bisque",
                position: "absolute",
                boxSizing: "border-box",
                right: 0,
                top: 0,
                height: (theme) => '100%',
                width: (theme) => theme.spacing(32),
                boxShadow: 2,
                opacity: 0.9,
                filter: 'blur(1px)',
                zIndex: 1
            }} /> */}

      {/* <Box sx={{
                position: "absolute",
                right: 0,
                bottom: 0,
                width: (theme) => '100%',
                height: (theme) => theme.spacing(16),
            }} /> */}

      {title &&
        <Box className={'.form-title-container'} sx={{ order: 1, alignSelf: titleAlignSelf }}>
          {/* <Typography sx={{ fontSize: "calc(1.6vh + 1.6vw)" }}>{title}</Typography> */}
          <Typography sx={{ fontSize: theme => `${fontSize}px` }}>{title}</Typography>
        </Box>
      }

      {description &&
        <Box className={'.form-description-container'} sx={{ order: 2, alignSelf: descriptionAlignSelf }}>
          <Typography sx={{ fontSize: theme => `${fontSize * 0.7}px` }}>{description}</Typography>
        </Box>
      }

      {progress &&
        <Box className={'.form-progress-container'} sx={{ order: 3, alignSelf: progressAlignSelf, minWidth: "180px" }}>
          <LinearProgress />
        </Box>
      }

      {children &&
        <Box className={'.form-children-container'} sx={{ order: 4, alignSelf: contentAlignSelf, flexGrow: contentFlexGrow, overflow: contentOverflow }}>
          {children}
        </Box>
      }

      {controls &&
        <Box className={'.form-controls-container'} sx={{ order: 5, alignSelf: controlsAlignSelf }}>
          <Box sx={{ display: "flex", justifyContent: "flex-start", gap: 1 }}>
            {controls.map((item, index) =>
              <Button
                key={index}
                autoFocus={item.focus === true || index === 0}
                focusRipple={true}
                size={item.size || "small"}
                variant={item.variant || "contained"}
                color={item.color || "primary"}
                onClick={item.action || props.actionClick}
              // sx={{ fontSize: theme => `${fontSize * 0.2}px` }}
              >
                {item.title || "OK"}
              </Button>
            )}
          </Box>
        </Box>
      }
    </Box>
  );
}