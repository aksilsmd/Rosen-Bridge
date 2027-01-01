// Local galactic axes (ICRS to Galactic). Origin = Sun at 2027-01-01 00 UTC.
// Same circular model as depG. Take the difference BEFORE converting to AU.
const transit = (() => {
  const basis = [
    [-.0548755604,-.8734370902,-.4838350155],
    [.4941094279,-.4448296300,.7469822445],
    [-.8676661490,-.1980763734,.4559837762]
  ];
  const radius = 26700, auPerLY = 299792.458*31557600/Ciel.AU;
  const position = day => {
    if (!Number.isFinite(day) || day < -82000 || day > 8700)
      throw new RangeError('Date hors du domaine des éléments orbitaux');
    const angle = anG(radius,0,day/365.25);
    const sun = [2*Math.sin(angle/2)**2,-Math.sin(angle),0].map(x=>x*radius*auPerLY);
    const planets = Object.keys(Ciel.EL).map(name=>{
      const v = Ciel.helio(name,2461406.5 + day);
      return {name, radius:Math.hypot(...v), xyz:basis.map((row,i)=>sun[i]+Ciel.dot(row,v))};
    });
    return {sun,planets};
  };
  position.rotate = vec=>basis.map(row=>Ciel.dot(row,vec));
  return position;
})();
