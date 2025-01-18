import React from 'react';

import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import { useTheme } from '@mui/material/styles';
import useLayout from "./useLayout";

import "./index.css";

export default ({ children, ...props }) => {

  const containerRef = React.useRef();

  const theme = useTheme();

  const {
    ready,
    layout,
    level,
    area,
    fontSize
  } = useLayout({ containerRef });

  const form = props.form || {};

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
    ready && <div ref={containerRef} className='asya-container'

      style={{
        "--spacing-unit": `${theme.spacing(1)}`,
        "--padding-left": `${padding(theme, 'left')}`,
        "--padding-right": `${padding(theme, 'right')}`,
        "--padding-top": `${padding(theme, 'top')}`,
        "--padding-bottom": `${padding(theme, 'bottom')}`,
        "--font-size": `${fontSize}px`,
        "--area": `${area}`,
        "--level": `${level}`,
        "--layout": `${layout}`,
        "--primary-color": `${theme.palette.primary.main}`,
        "--secondary-color": `${theme.palette.secondary.main}`,
        "--text-primary": `${theme.palette.text.primary}`,
        "--text-secondary": `${theme.palette.text.secondary}`,
        "--background-default": `${theme.palette.background.default}`,
        "--background-paper": `${theme.palette.background.paper}`,
        "--border-radius": `${theme.shape.borderRadius}px`,
        "--box-shadow": `${theme.shadows[1]}`,
        "--row-gap": `${theme.spacing(containerRowGap)}`,
        "--primary-light": `${theme.palette.primary.light}`,
        "--primary-dark": `${theme.palette.primary.dark}`,
        "--secondary-light": `${theme.palette.secondary.light}`,
        "--secondary-dark": `${theme.palette.secondary.dark}`,
        "--error-color": `${theme.palette.error.main}`,
        "--warning-color": `${theme.palette.warning.main}`,
        "--info-color": `${theme.palette.info.main}`,
        "--success-color": `${theme.palette.success.main}`,
        "--divider-color": `${theme.palette.divider}`,
        "--font-family": `${theme.typography.fontFamily}`,
        "--h1-font-size": `${theme.typography.h1.fontSize}`,
        "--h2-font-size": `${theme.typography.h2.fontSize}`,
        "--h3-font-size": `${theme.typography.h3.fontSize}`,
        "--body-font-size": `${theme.typography.body1.fontSize}`,
        "--font-weight-light": `${theme.typography.fontWeightLight}`,
        "--font-weight-regular": `${theme.typography.fontWeightRegular}`,
        "--font-weight-bold": `${theme.typography.fontWeightBold}`,
        "--breakpoint-xs": `${theme.breakpoints.values.xs}px`,
        "--breakpoint-sm": `${theme.breakpoints.values.sm}px`,
        "--breakpoint-md": `${theme.breakpoints.values.md}px`,
        "--breakpoint-lg": `${theme.breakpoints.values.lg}px`,
        "--breakpoint-xl": `${theme.breakpoints.values.xl}px`,
        "rowGap": `${theme.spacing(containerRowGap)}`,
        "overflow": containerOverflow,
        "backgroundColor": containerBackgroundColor,
        "color": containerColor,
        "alignItems": containerAlignItems,
        "justifyContent": containerJustifyContent
      }}
    >
      {/* {<Box sx={{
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
      }} />} */}

      {title &&
        <div className={'asya-title-container'} style={{ alignSelf: titleAlignSelf }}>
          {/* <Typography sx={{ fontSize: "calc(1.6vh + 1.6vw)" }}>{title}</Typography> */}
          <Typography sx={{ fontSize: theme => `${fontSize}px` }}>{title}</Typography>
        </div>
      }

      {progress &&
        <div className={'asya-progress-container'} style={{ alignSelf: progressAlignSelf }}>
          <LinearProgress />
        </div>
      }

      {description &&
        <div className={'asya-description-container'} style={{ alignSelf: descriptionAlignSelf }}>
          <Typography sx={{ fontSize: theme => `${fontSize * 0.7}px` }}>{description}</Typography>
        </div>
      }

      {children &&
        <div className={'asya-children-container'} style={{ alignSelf: contentAlignSelf, flexGrow: contentFlexGrow, overflow: contentOverflow }}>
          {children}
        </div>
      }

      {controls &&
        <div className={'asya-controls-container'} style={{ alignSelf: controlsAlignSelf }}>
          <div style={{ display: "flex", justifyContent: "flex-start", gap: theme.spacing(1) }}>
            {controls.map((item, index) =>
              <Button
                key={index}
                autoFocus={item.focus === true || index === 0}
                focusRipple={true}
                size={item.size || "small"}
                variant={item.variant || "contained"}
                color={item.color || "primary"}
                onClick={item.action || props.actionClick}
              >
                {item.title || "OK"}
              </Button>
            )}
          </div>
        </div>
      }
    </div>
  );
}