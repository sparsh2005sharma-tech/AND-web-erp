const images = import.meta.glob('../assets/png/*.png', {
  eager: true,
  import: 'default'
});

const imagePaths = Object.freeze({
  Logo: images['../assets/png/Andlogo.png'],
  LogoIcon: images['../assets/png/and-icon.png'],
  LogoName: images['../assets/png/and-logo-name.png'],
  AvatarGroup: images['../assets/png/avatar-group.png'],
  Gallery: images['../assets/png/gallery.png'],
  Bg: images['../assets/png/bg.jpg'],
});

export default imagePaths;
