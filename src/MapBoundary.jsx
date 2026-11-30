import React from 'react';
export default class MapBoundary extends React.Component {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<div className="map map-recovery" role="status"><h3>The map could not load.</h3><p>The branch list and directions are still available.</p><button className="button secondary" onClick={()=>window.location.reload()}>Reload map</button></div>:this.props.children;}
}
