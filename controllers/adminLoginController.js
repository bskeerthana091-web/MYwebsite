// Admin login page controller
const adminLoginPage = async (req, res) => {
    try {
        res.render("admin-login");
    } catch (error) {
        console.error(error);
        res.status(500).send("Error loading admin login page");
    }
};

export { adminLoginPage };
