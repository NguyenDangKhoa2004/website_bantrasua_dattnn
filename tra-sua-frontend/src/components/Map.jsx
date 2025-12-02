import { GoogleMap, Marker } from "@react-google-maps/api";

const Map = (props) => {
  const { isLoaded } = props;
  const containerStyle = {
    width: "400px",
    height: "400px",
  };
  const center = {
    lat: 10.738165844857244,
    lng: 106.67784282519942,
  };

  //   LatLng stu = new LatLng(10.738165844857244, 106.67784282519942);
  return isLoaded ? (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={18}
      // onLoad={onLoad}
      // onUnmount={onUnmount}
    >
      
      <Marker position={center}></Marker>
    </GoogleMap>
  ) : (
    <></>
  );
};

export default Map;
