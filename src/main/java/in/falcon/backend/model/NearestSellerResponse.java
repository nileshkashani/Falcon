    package in.falcon.backend.model;

    import in.falcon.backend.model.User;

    public class NearestSellerResponse {
        private User seller;
        private double distanceKm;
        private double etaMinutes;
        

        public NearestSellerResponse(User seller, double distanceKm, double etaMinutes) {
            this.seller = seller;
            this.distanceKm = distanceKm;
            this.etaMinutes = etaMinutes;
        }

        public User getSeller() {
            return seller;
        }

        public double getDistanceKm() {
            return distanceKm;
        }

        public double getEtaMinutes() {
            return etaMinutes;
        }
    }
