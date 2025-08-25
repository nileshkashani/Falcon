package in.falcon.backend.model;

public class NearestDeliveryBoyResponse {
    private Integer deliveryBoyId;
    private String name;
    private double distanceKm;
    private double etaMinutes;
    private double latitude;
    private double longitude;

    public NearestDeliveryBoyResponse(Integer deliveryBoyId, String name, double distanceKm, double etaMinutes ,double latitude, double longitude) {
        this.deliveryBoyId = deliveryBoyId;
        this.name = name;
        this.distanceKm = distanceKm;
        this.etaMinutes = etaMinutes;
        this.latitude = latitude;
        this.longitude = longitude;
    }

    public Integer getDeliveryBoyId() {
        return deliveryBoyId;
    }

    public void setDeliveryBoyId(Integer deliveryBoyId) {
        this.deliveryBoyId = deliveryBoyId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public double getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(double distanceKm) {
        this.distanceKm = distanceKm;
    }

    public double getEtaMinutes() {
        return etaMinutes;
    }

    public void setEtaMinutes(double etaMinutes) {
        this.etaMinutes = etaMinutes;
    }
    public double getLatitude() {
        return latitude;
    }
    public void setLatitude(double latitude) {
        this.latitude = latitude;
    }
    public double getLongitude() {
        return longitude;
    }
    public void setLongitude(double longitude) {
        this.longitude = longitude;
    }
}
