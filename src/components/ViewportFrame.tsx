export function ViewportFrame() {
  return (
    <>
      <div className="frame" aria-hidden="true">
        <span className="frame__corner frame__corner--tl" />
        <span className="frame__corner frame__corner--tr" />
        <span className="frame__corner frame__corner--bl" />
        <span className="frame__corner frame__corner--br" />
        <span className="frame__rule frame__rule--left" />
        <span className="frame__rule frame__rule--right" />
        <span className="frame__readout frame__readout--left">
          RA 17H 45M 40S
          <br />
          DEC −29° 00′ 28″
        </span>
        <span className="frame__readout frame__readout--right">OBSERVATORY / ONLINE</span>
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  )
}