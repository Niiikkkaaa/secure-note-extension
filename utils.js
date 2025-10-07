function encode(text) {
  return btoa(text);
}

function decode(encoded) {
  return atob(encoded);
}