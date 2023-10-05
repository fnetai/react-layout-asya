import React from "react";

import Layout from "../src";

export default () => {
    return (
        <Layout
            title="Title is here!"
            description="Description is here! It can be long or short."
            controls={[
                { title: "Control 1", action: () => alert('Control 1') },
                { title: "Control 2", action: () => alert('Control 2') },
            ]}
        >
            <div>
                Some content or components here!
            </div>
        </Layout>
    )
}